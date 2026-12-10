import { Component, inject, input, output, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Produto } from '../../../model/produto';
import { QuantidadeControle } from '../../../shared/quantidade-controle/quantidade-controle';
import { DescontoPipe } from '../../../shared/pipes/desconto-pipe';
import { Truncar } from '../../../shared/pipes/truncar-pipe';
import { CarrinhoService } from '../../carrinho/services/carrinho.service';
import { LoggerService } from '../../../core/logger/logger.service';

@Component({
  selector: 'app-card-produto',
  imports: [QuantidadeControle, DescontoPipe, CurrencyPipe, Truncar],
  templateUrl: './card-produto.html',
  styleUrl: './card-produto.css',
})
export class CardProduto {
  private carrinhoService = inject(CarrinhoService);
  private logger = inject(LoggerService);

  produto = input.required<Produto>();
  qtde = signal<number>(1);

  view = output<number>();

  onAdd() {
    const p = this.produto();
    this.carrinhoService.adicionar(p, this.qtde());
    this.logger.info('[CardProduto] adicionado ao carrinho', {
      id: p.id,
      qtd: this.qtde(),
    });
  }

  onView() {
    this.view.emit(this.produto().id);
  }
}