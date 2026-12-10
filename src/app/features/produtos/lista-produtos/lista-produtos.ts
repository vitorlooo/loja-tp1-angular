import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Produto } from '../../../model/produto';
import { CardProduto } from '../card-produto/card-produto';
import { ProdutoService } from '../services/produto.service';

@Component({
  selector: 'app-lista-produtos',
  imports: [CardProduto],
  templateUrl: './lista-produtos.html',
  styleUrl: './lista-produtos.css',
})
export class ListaProdutos {
  private produtoService = inject(ProdutoService);
  private router = inject(Router);

  carregando = signal(true);

  private produtos = toSignal<Produto[], Produto[]>(
    this.produtoService.listar().pipe(finalize(() => this.carregando.set(false))),
    { initialValue: [] }
  );

  apenasPromo = signal(false);

  produtoExibidos = computed(() =>
    this.apenasPromo()
      ? this.produtos().filter((p) => p.promo)
      : this.produtos()
  );

  alternarPromo() {
    this.apenasPromo.update((v) => !v);
  }

  onViewProduct(id: number) {
    this.router.navigate(['/produtos', id]);
  }

  onAddProduct(rota: string) {
    this.router.navigate([rota]);
  }
}