import { computed, effect, inject, Service, signal } from '@angular/core';
import { ItemPedido } from '../../../model/item-pedido';
import { Produto } from '../../../model/produto';
import { LoggerService } from '../../../core/logger/logger.service';

const chave = 'lojatp1_carrinho';

@Service()
export class CarrinhoService {
    private logger = inject(LoggerService);
    private _listaItens = signal<ItemPedido[]>(this._carregarProdutos());

    itens = this._listaItens.asReadonly();
    qtdItens = computed(() =>
        this._listaItens().reduce((soma, item) => soma + item.quantidade, 0)
    );
    valorTotal = computed(() =>
        this._listaItens().reduce(
            (soma, item) => soma + item.quantidade * item.produto.preco,
            0
        )
    );

    constructor() {
        effect(() => {
            try {
                localStorage.setItem(chave, JSON.stringify(this._listaItens()));
            } catch (e) {
                this.logger.warn('[CarrinhoService] falha ao persistir localStorage', e);
            }
        });
    }

    private _carregarProdutos(): ItemPedido[] {
        try {
            const conteudo = localStorage.getItem(chave);
            if (!conteudo) return [];
            return JSON.parse(conteudo) as ItemPedido[];
        } catch (e) {
            this.logger.warn('[CarrinhoService] erro lendo localStorage', e);
            return [];
        }
    }

    adicionar(produto: Produto, quantidade = 1) {
        if (!produto) return;
        const itens = this._listaItens();
        const idx = itens.findIndex((it) => it.produto.id === produto.id);
        if (idx > -1) {
            const atualizada = itens.slice();
            atualizada[idx] = {
                ...atualizada[idx],
                quantidade: atualizada[idx].quantidade + quantidade,
            };
            this._listaItens.set(atualizada);
        } else {
            const novoProd: ItemPedido = { produto, quantidade };
            this._listaItens.set([...itens, novoProd]);
        }
        this.logger.info('[CarrinhoService] adicionar', { id: produto.id, quantidade });
    }

    remover(idProduto: number) {
        this._listaItens.set(
            this._listaItens().filter((i) => i.produto.id !== idProduto)
        );
        this.logger.info('[CarrinhoService] remover', idProduto);
    }

    atualizarQtd(idProduto: number, quantidade: number) {
        if (quantidade <= 0) {
            this.remover(idProduto);
            return;
        }
        const itens = this._listaItens();
        const idx = itens.findIndex((it) => it.produto.id === idProduto);
        if (idx > -1) {
            const atualizada = itens.slice();
            atualizada[idx] = { ...atualizada[idx], quantidade };
            this._listaItens.set(atualizada);
            this.logger.info('[CarrinhoService] atualizarQtd', { idProduto, quantidade });
        }
    }

    limpar() {
        this._listaItens.set([]);
        this.logger.info('[CarrinhoService] limpar');
    }
}