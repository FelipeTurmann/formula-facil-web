import {MatPaginatorIntl} from '@angular/material/paginator';
export function paginatorIntl():MatPaginatorIntl {
 const p=new MatPaginatorIntl();p.itemsPerPageLabel='Itens por página:';p.nextPageLabel='Próxima página';p.previousPageLabel='Página anterior';p.firstPageLabel='Primeira página';p.lastPageLabel='Última página';
 p.getRangeLabel=(page,size,total)=>total===0?'0 de 0':(page*size+1)+'–'+Math.min((page+1)*size,total)+' de '+total;
 return p;
}
