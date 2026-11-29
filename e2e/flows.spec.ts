import {test,expect,Page,APIRequestContext} from '@playwright/test';
import {randomInt,randomUUID} from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
const reason='Solicitação fictícia de cancelamento para teste.';
async function login(page:Page,admin=false){
 await page.goto('/login');
 await page.getByLabel('E-mail',{exact:true}).fill(admin?'admin@exemplo.com':'farmaceutico@exemplo.com');
 await page.getByLabel('Senha',{exact:true}).fill(admin?'AdminDemo123!':'FarmaciaDemo123!');
 const pending=page.waitForResponse(r=>r.url().endsWith('/api/v1/auth/login')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'Entrar',exact:true}).click();
 const response=await pending;expect(response.status()).toBe(200);
 await expect(page).toHaveURL(/\/admin$/);await expect(page.getByRole('heading',{name:'Dashboard',exact:true})).toBeVisible();
 return (await response.json()).accessToken as string;
}
async function createUI(page:Page,ref='E2E-'+randomUUID().slice(0,12),openDetails=true){
 await page.getByRole('link',{name:'Cadastrar pedido',exact:true}).first().click();
 await page.getByLabel('Número da requisição',{exact:true}).fill(ref);
 await page.getByLabel('Nome do cliente',{exact:true}).fill('Cliente Fictício E2E');
 await page.getByLabel('Telefone do cliente',{exact:true}).fill('(41) 99999-9999');
 const order=await registerUI(page);
 if(openDetails){
  await page.getByRole('link',{name:'Ver detalhes do pedido',exact:true}).click();
  await expect(page.getByRole('heading',{name:ref,exact:true})).toBeVisible();
 }
 return order;
}
async function registerUI(page:Page){
 const pending=page.waitForResponse(r=>r.url().endsWith('/api/v1/pedidos')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'Registrar pedido',exact:true}).click();
 const response=await pending;expect(response.status()).toBe(201);const order=await response.json();
 await expect(page.locator('.tracking-code')).toHaveText(order.codigoAcompanhamento);
 return order;
}
function pharmacyDate(offset = 0): Date {
 const parts = new Intl.DateTimeFormat('en', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric'
 }).formatToParts(new Date());
 const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(entry => entry.type === type)?.value);
 return new Date(Date.UTC(part('year'), part('month') - 1, part('day') + offset));
}
function calendarDay(page: Page, date: Date) {
 const name = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
 }).format(date);
 return page.locator('mat-calendar').getByRole('button', {name, exact: true});
}
async function chooseDate(page: Page, label: string) {
 const tomorrow = pharmacyDate(1);
 await page.getByLabel(label, {exact: true}).click();
 await expect(page.locator('mat-calendar')).toBeVisible();
 if (tomorrow.getUTCMonth() !== pharmacyDate().getUTCMonth()) {
  await page.getByRole('button', {name: 'Próximo mês', exact: true}).click();
 }
 await calendarDay(page, tomorrow).click();
 await expect(page.locator('mat-calendar')).toHaveCount(0);
 return tomorrow.toISOString().slice(0, 10);
}
async function openOrder(page:Page,ref:string){
 await page.locator('nav').getByRole('link',{name:'Pedidos',exact:true}).click();
 await page.getByLabel('Número da requisição',{exact:true}).fill(ref);
 await page.getByRole('button',{name:'Buscar',exact:true}).click();
 await page.getByRole('link',{name:'Ver detalhes de '+ref}).click();
}
async function advanceUI(page:Page,label:string){
 await page.getByRole('combobox',{name:'Próximo status',exact:true}).click();
 await page.getByRole('option',{name:label,exact:true}).click();
 const pending=page.waitForResponse(r=>r.url().endsWith('/status')&&r.request().method()==='PATCH');
 await page.getByRole('button',{name:'Atualizar status',exact:true}).click();
 expect((await pending).status()).toBe(200);
 await expect(page.locator('.page-heading ff-status')).toContainText(label);
}
async function cancelUI(page:Page){
 await page.getByRole('button',{name:'Cancelar pedido',exact:true}).click();
 await page.getByLabel('Motivo do cancelamento',{exact:true}).fill(reason);
 const pending=page.waitForResponse(r=>r.url().endsWith('/cancelamento')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'Confirmar cancelamento',exact:true}).click();
 expect((await pending).status()).toBe(200);await expect(page.locator('.page-heading ff-status')).toContainText('Cancelado');
}
async function apiCreate(api:APIRequestContext,token:string){
 const r=await api.post('/api/v1/pedidos',{headers:{Authorization:'Bearer '+token},data:{numeroRequisicao:'E2E-'+randomUUID().slice(0,12),nomeCliente:'Cliente Fictício',telefoneCliente:'41999999999'}});
 expect(r.status()).toBe(201);return r.json();
}
test('E2E-001 cadastro, cliente anônimo, atualização manual e entrega',async({page,browser})=>{
 await login(page);const order=await createUI(page);
 const context=await browser.newContext({timezoneId:'Pacific/Auckland'});const client=await context.newPage();
 await client.goto('http://127.0.0.1:4201/acompanhar/'+order.codigoAcompanhamento);
 await expect(client.locator('ff-status')).toContainText('Registrado');
 const pharmacyTime=new Date(order.atualizadoEm).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short',hourCycle:'h23'}).replace(',','');
 await expect(client.locator('.tracking-update strong')).toHaveText(pharmacyTime);
 await advanceUI(page,'Em preparação');
 await expect(client.locator('ff-status')).toContainText('Registrado');
 await client.getByRole('button',{name:'Atualizar status',exact:true}).click();
 await expect(client.locator('ff-status')).toContainText('Em preparação');
 for(const label of ['Em conferência','Pronto','Entregue'])await advanceUI(page,label);
 await expect(page.getByRole('button',{name:'Editar previsão',exact:true})).toHaveCount(0);
 await expect(page.locator('.history-list li')).toHaveCount(5);
 await client.getByRole('button',{name:'Atualizar status',exact:true}).click();
 await expect(client.locator('ff-status')).toContainText('Entregue');await context.close();
});
test('reutiliza dados no cadastro e acompanha itens por links independentes', async ({page, browser}) => {
  await login(page);
  const base = String(randomInt(100000000, 1000000000));
  const primeiro = await createUI(page, base + '-1', false);
  await page.getByRole('button', {name:'Cadastrar próximo item'}).click();
  await expect(page.getByLabel('Número da requisição', {exact: true})).toHaveValue(base + '-2');
  await expect(page.getByLabel('Nome do cliente', {exact: true})).toHaveValue(primeiro.nomeCliente);
  await expect(page.getByLabel('Telefone do cliente', {exact: true})).toHaveValue('(41) 99999-9999');
  const previsto = await chooseDate(page, 'Previsão de entrega (opcional)');
  const segundo = await registerUI(page);
  expect(segundo.previsaoEntrega).toBe(previsto);
  await page.getByRole('link', {name: 'Ver detalhes do pedido', exact: true}).click();
  await advanceUI(page, 'Em preparação');
  await openOrder(page, primeiro.numeroRequisicao);
  await advanceUI(page, 'Pronto');

  const context = await browser.newContext();
  try {
    const cliente = await context.newPage();
    await cliente.goto('http://127.0.0.1:4201/acompanhar/' + segundo.codigoAcompanhamento);
    const seletor = cliente.getByRole('combobox', {name: 'Item do pedido'});
    await expect(seletor).toHaveValue(segundo.codigoAcompanhamento);
    await expect(cliente.locator('ff-status')).toContainText('Em preparação');

    await seletor.selectOption({label: 'Item 1'});
    await expect(cliente).toHaveURL(new RegExp('/acompanhar/' + primeiro.codigoAcompanhamento + '$'));
    await expect(cliente.locator('ff-status')).toContainText('Pronto');
    await expect(cliente.getByText('Ultrapassada sem registro', {exact: true})).toHaveCount(2);
    await expect(seletor).toHaveValue(primeiro.codigoAcompanhamento);

    await cliente.goBack();
    await expect(seletor).toHaveValue(segundo.codigoAcompanhamento);
    await expect(cliente.locator('ff-status')).toContainText('Em preparação');
    await expect(cliente.getByText('Ultrapassada sem registro', {exact: true})).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('E2E-002 e E2E-008 farmacêutico cancela registrado, motivo interno',async({page,browser})=>{
 await login(page);const order=await createUI(page);await cancelUI(page);
 await expect(page.locator('.history-list')).toContainText(reason);
 await expect(page.getByRole('button',{name:'Cancelar pedido',exact:true})).toHaveCount(0);
 const context=await browser.newContext({timezoneId:'Pacific/Auckland'});const client=await context.newPage();
 await client.goto('http://127.0.0.1:4201/acompanhar/'+order.codigoAcompanhamento);
 await expect(client.locator('ff-status')).toContainText('Cancelado');
 await expect(client.locator('body')).not.toContainText(reason);
 await expect(client.locator('body')).not.toContainText('Cliente Fictício');await context.close();
});
test('E2E-003 segurança: login, rotas, tokens e perfis',async({page,request})=>{
 await page.goto('/admin/pedidos');await expect(page).toHaveURL(/\/login$/);
 await page.getByLabel('E-mail',{exact:true}).fill('farmaceutico@exemplo.com');
 await page.getByLabel('Senha',{exact:true}).fill('incorreta');
 await page.getByRole('button',{name:'Entrar',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('E-mail ou senha inválidos');
 const token=await login(page);
 await expect(page.locator('nav').getByRole('link',{name:'Usuários'})).toHaveCount(0);
 expect((await request.get('/api/v1/pedidos')).status()).toBe(401);
 expect((await request.get('/api/v1/auth/me',{headers:{Authorization:'Bearer invalido'}})).status()).toBe(401);
 expect((await request.get('/api/v1/usuarios',{headers:{Authorization:'Bearer '+token}})).status()).toBe(403);
 await page.reload();await expect(page).toHaveURL(/\/login$/);
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});
test('E2E-004 validações e requisição duplicada sem diferenciar caixa',async({page,request})=>{
 const token=await login(page);const order=await apiCreate(request,token);
 await page.getByRole('link',{name:'Cadastrar pedido',exact:true}).first().click();
 await page.getByRole('button',{name:'Registrar pedido',exact:true}).click();
 await expect(page.locator('mat-error').first()).toBeVisible();
 await page.getByLabel('Número da requisição',{exact:true}).fill(order.numeroRequisicao.toLowerCase());
 await page.getByLabel('Nome do cliente',{exact:true}).fill('Cliente Fictício');
 await page.getByLabel('Telefone do cliente',{exact:true}).fill('123');
 await page.getByRole('button',{name:'Registrar pedido',exact:true}).click();
 await expect(page.locator('mat-error')).toContainText(['Informe um telefone brasileiro']);
 await page.getByLabel('Telefone do cliente',{exact:true}).fill('41999999999');
 await page.getByLabel('Previsão de entrega (opcional)',{exact:true}).click();
 const ontem=pharmacyDate(-1);
 if(ontem.getUTCMonth()===pharmacyDate().getUTCMonth()){
  await expect(calendarDay(page,ontem)).toBeDisabled();
 }else{
  await expect(page.getByRole('button',{name:'Mês anterior',exact:true})).toBeDisabled();
 }
 await expect(page.locator('mat-calendar .mat-calendar-body-active')).toBeFocused();
 await expect.poll(() => page.locator('mat-datepicker-content').evaluate(element =>
  element.getAnimations().some(animation => animation.playState === 'running')
 )).toBe(false);
 await page.keyboard.press('Escape');
 await expect(page.locator('mat-calendar')).toHaveCount(0);
 await page.getByRole('button',{name:'Registrar pedido',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Já existe');
 await openOrder(page,order.numeroRequisicao);
 await page.getByRole('button',{name:'Cancelar pedido',exact:true}).click();
 await page.getByRole('button',{name:'Confirmar cancelamento',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('dialog').locator('mat-error')).toBeVisible();
 await page.getByLabel('Motivo do cancelamento',{exact:true}).fill('curto');
 await page.getByRole('button',{name:'Confirmar cancelamento',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 const unchanged=await request.get('/api/v1/pedidos/'+order.id,{headers:{Authorization:'Bearer '+token}});
 const unchangedOrder=await unchanged.json();expect(unchangedOrder.status).toBe('REGISTRADO');expect(unchangedOrder.historico).toHaveLength(1);
 await page.keyboard.press('Escape');
});
test('E2E-005 duas sessões, conflito de versão e histórico consistente',async({page,browser,request})=>{
 const token=await login(page);const order=await createUI(page);
 const context=await browser.newContext({timezoneId:'Pacific/Auckland'});const other=await context.newPage();
 await login(other);await openOrder(other,order.numeroRequisicao);
 await advanceUI(page,'Pronto');
 await other.getByRole('combobox',{name:'Próximo status',exact:true}).click();
 await other.getByRole('option',{name:'Em preparação',exact:true}).click();
 const response=other.waitForResponse(r=>r.url().endsWith('/status')&&r.request().method()==='PATCH');
 await other.getByRole('button',{name:'Atualizar status',exact:true}).click();
 expect((await response).status()).toBe(409);await expect(other.getByRole('alert')).toContainText('Atualize os dados');
 const result=await request.get('/api/v1/pedidos/'+order.id,{headers:{Authorization:'Bearer '+token}});
 expect((await result.json()).historico).toHaveLength(2);await context.close();
});
test('E2E-007 clipboard e WhatsApp sem envio real',async({page,context})=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);await login(page);const order=await createUI(page);
 await page.getByRole('button',{name:'Copiar código',exact:true}).click();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(order.codigoAcompanhamento);
 await page.getByRole('button',{name:'Copiar link',exact:true}).click();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('/acompanhar/'+order.codigoAcompanhamento);
 const href=await page.getByRole('link',{name:'Compartilhar no WhatsApp'}).getAttribute('href');const url=new URL(href!);
 expect(url.pathname).toBe('/5541999999999');expect(url.searchParams.get('text')).toContain(order.codigoAcompanhamento);
});
test('E2E-009 somente ADMIN cancela após preparação',async({page,browser,request})=>{
 const employee=await login(page);const order=await createUI(page);await advanceUI(page,'Em preparação');
 await expect(page.getByRole('button',{name:'Cancelar pedido',exact:true})).toHaveCount(0);
 expect((await request.post('/api/v1/pedidos/'+order.id+'/cancelamento',{headers:{Authorization:'Bearer '+employee},data:{motivo:reason,versao:1}})).status()).toBe(403);
 const context=await browser.newContext({timezoneId:'Pacific/Auckland'});const admin=await context.newPage();await login(admin,true);
 await openOrder(admin,order.numeroRequisicao);await cancelUI(admin);
 await expect(admin.locator('.history-list li')).toHaveCount(3);
 const publicResponse=await request.get('/api/v1/public/pedidos/'+order.codigoAcompanhamento);
 expect(publicResponse.status()).toBe(200);const publicOrder=await publicResponse.json();
 expect(publicOrder.status).toBe('CANCELADO');expect(JSON.stringify(publicOrder)).not.toContain(reason);
 await context.close();
});
test('E2E-010 avanço direto não inventa etapas executadas',async({page,browser})=>{
 await login(page);const order=await createUI(page);await advanceUI(page,'Pronto');
 await expect(page.locator('.history-list li')).toHaveCount(2);
 const context=await browser.newContext({timezoneId:'Pacific/Auckland'});const client=await context.newPage();
 await client.goto('http://127.0.0.1:4201/acompanhar/'+order.codigoAcompanhamento);
 await expect(client.getByText('Ultrapassada sem registro',{exact:true})).toHaveCount(2);await context.close();
});
test('E2E-011 entrega direta irreversível na UI e API',async({page,request})=>{
 const token=await login(page,true);const order=await createUI(page);await advanceUI(page,'Entregue');
 const headers={Authorization:'Bearer '+token};
 expect((await request.patch('/api/v1/pedidos/'+order.id+'/status',{headers,data:{novoStatus:'PRONTO',versao:1}})).status()).toBe(409);
 expect((await request.patch('/api/v1/pedidos/'+order.id+'/previsao',{headers,data:{previsaoEntrega:null,versao:1}})).status()).toBe(409);
 expect((await request.post('/api/v1/pedidos/'+order.id+'/cancelamento',{headers,data:{motivo:reason,versao:1}})).status()).toBe(409);
 await expect(page.locator('.history-list li')).toHaveCount(2);
});
test('previsão editada, repetida e removida preserva histórico',async({page})=>{
 await login(page);await createUI(page);
 await page.getByRole('button',{name:'Editar previsão',exact:true}).click();
 const previsto=await chooseDate(page,'Previsão de entrega');
 const edited=page.waitForResponse(r=>r.url().endsWith('/previsao')&&r.request().method()==='PATCH');
 await page.getByRole('button',{name:'Salvar previsão',exact:true}).click();
 expect((await (await edited).json()).previsaoEntrega).toBe(previsto);
 await expect(page.locator('.history-list li')).toHaveCount(2);
 await page.getByRole('button',{name:'Editar previsão',exact:true}).click();
 const same=page.waitForResponse(r=>r.url().endsWith('/previsao')&&r.request().method()==='PATCH');
 await page.getByRole('button',{name:'Salvar previsão',exact:true}).click();expect((await same).status()).toBe(200);
 await expect(page.locator('.history-list li')).toHaveCount(2);
 await page.getByRole('button',{name:'Editar previsão',exact:true}).click();
 await page.getByRole('button',{name:'Limpar previsão',exact:true}).click();
 await page.getByRole('button',{name:'Salvar previsão',exact:true}).click();
 await expect(page.locator('.history-list li')).toHaveCount(3);
});
for(const viewport of [{width:375,height:812},{width:768,height:1024},{width:1440,height:900}]){
 test('E2E-006 responsividade e capturas '+viewport.width,async({page},testInfo)=>{
  await page.setViewportSize(viewport);
  async function capture(name:string){
   await expect(page.locator('ff-loading')).toHaveCount(0);
   await page.evaluate(()=>document.fonts.ready);
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
   expect(audit.violations,JSON.stringify(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),null,2)).toEqual([]);
   await page.screenshot({path:testInfo.outputPath(name+'.png'),fullPage:true});
  }
  async function menu(){if(viewport.width<1024)await page.getByRole('button',{name:'Abrir menu'}).click();}
  await page.goto('/');await expect(page.getByRole('heading',{name:'Acompanhe seu pedido com facilidade'})).toBeVisible();await capture('home');
  await page.goto('/login');await capture('login');await login(page,true);
  await expect(page.getByTestId('total-orders')).toBeVisible();await capture('dashboard');
  if(viewport.width<1024){
   const toggle=page.getByRole('button',{name:'Abrir menu'});
   await toggle.click();
   await expect(page.locator('aside').getByRole('button',{name:'Fechar menu'})).toBeFocused();
   await page.keyboard.press('Shift+Tab');
   await expect(page.locator('aside').getByRole('button',{name:'Sair da conta'})).toBeFocused();
   await page.keyboard.press('Tab');
   await expect(page.locator('aside').getByRole('button',{name:'Fechar menu'})).toBeFocused();
   await page.keyboard.press('Escape');await expect(toggle).toBeFocused();await expect(toggle).toHaveAttribute('aria-expanded','false');
  }
  await menu();await page.locator('nav').getByRole('link',{name:'Pedidos',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Pedidos',exact:true})).toBeVisible();await capture('pedidos');
  await menu();await page.locator('nav').getByRole('link',{name:'Cadastrar pedido',exact:true}).click();await capture('cadastro');
  await page.getByLabel('Número da requisição',{exact:true}).fill('RESP-'+randomUUID().slice(0,12));
  await page.getByLabel('Nome do cliente',{exact:true}).fill('Cliente Responsivo');await page.getByLabel('Telefone do cliente',{exact:true}).fill('41999999999');
  const response=page.waitForResponse(r=>r.url().endsWith('/api/v1/pedidos')&&r.request().method()==='POST');
  await page.getByRole('button',{name:'Registrar pedido',exact:true}).click();const order=await (await response).json();
  await page.getByRole('link',{name:'Ver detalhes do pedido',exact:true}).click();
  await expect(page.getByRole('heading',{name:order.numeroRequisicao,exact:true})).toBeVisible();await capture('detalhes');
  await page.getByRole('button',{name:'Cancelar pedido',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByLabel('Motivo do cancelamento',{exact:true})).toBeFocused();await page.keyboard.press('Escape');
  await menu();await page.locator('nav').getByRole('link',{name:'Usuários',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Usuários',exact:true})).toBeVisible();await capture('usuarios');
  await page.goto('/acompanhar');await capture('consulta');await page.getByLabel('Código de acompanhamento',{exact:true}).fill(order.codigoAcompanhamento);
  await page.getByRole('button',{name:'Consultar pedido'}).click();await expect(page.locator('ff-status')).toContainText('Registrado');await capture('acompanhamento');
  await page.goto('/pagina-inexistente');
  await expect(page.getByRole('heading',{name:'Página não encontrada'})).toBeVisible();await capture('pagina-nao-encontrada');
  await page.getByRole('link',{name:'Voltar ao início'}).click();await expect(page).toHaveURL('/');
 });
}
