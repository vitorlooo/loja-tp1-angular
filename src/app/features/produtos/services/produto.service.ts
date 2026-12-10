import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of } from 'rxjs';
import { LoggerService } from '../../../core/logger/logger.service';
import { Produto, ProdutoMapper } from '../../../model/produto';

@Service()
export class ProdutoService {
  private logger = inject(LoggerService);
  private http = inject(HttpClient);
  private apiUrl = 'https://fakestoreapi.com/products';

  listar(): Observable<Produto[]> {
    this.logger.info('[ProdutoService] listar() consumindo API externa');
    return this.http.get<any[]>(this.apiUrl).pipe(
      map((lista) => lista.map((prod) => ProdutoMapper.fromJson(prod))),
      catchError((erro) => {
        this.logger.error('[ProdutoService] erro ao listar produtos', erro);
        return of([]);
      })
    );
  }

  getById(id: number): Observable<Produto | undefined> {
    this.logger.info('[ProdutoService] getById', { id });
    return of(undefined);
  }

  criar(produto: Produto): Observable<any> {
    this.logger.info('[ProdutoService] criar()', produto);
    return this.http.post(this.apiUrl, ProdutoMapper.toJson(produto));
  }
}