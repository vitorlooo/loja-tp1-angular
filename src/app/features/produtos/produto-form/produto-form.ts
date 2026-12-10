import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ProdutoService } from '../services/produto.service';
import { LoggerService } from '../../../core/logger/logger.service';
import { Produto } from '../../../model/produto';

@Component({
  selector: 'app-produto-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './produto-form.html',
  styleUrl: './produto-form.css',
})
export class ProdutoForm {
  private produtoService = inject(ProdutoService);
  private logger = inject(LoggerService);
  private router = inject(Router);

  enviando = signal(false);
  mensagem = signal('');
  novaCategoria = signal('');

  private produtos = toSignal(this.produtoService.listar(), { initialValue: [] });

  categorias = computed(() => {
    const lista = this.produtos().map((p) => p.categoria).filter(Boolean);
    const unicas = Array.from(new Set(lista));
    return [...unicas, 'Outra'];
  });

  categoriaSelecionada = signal('');
  mostrarNovaCategoria = computed(() => this.categoriaSelecionada() === 'Outra');

  novoProduto: Produto = {
    id: 0,
    nome: '',
    preco: 0,
    descricao: '',
    imageUrl: '',
    categoria: '',
    promo: false,
  };

  onSubmit(form: NgForm) {
    if (form.invalid) {
      this.mensagem.set('Preencha todos os campos obrigatórios.');
      return;
    }

    this.novoProduto.categoria =
      this.categoriaSelecionada() === 'Outra'
        ? this.novaCategoria()
        : this.categoriaSelecionada();

    this.enviando.set(true);
    this.mensagem.set('Enviando produto...');

    this.produtoService
      .criar(this.novoProduto)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (res) => {
          this.logger.info('[ProdutoForm] Produto criado', res);
          this.mensagem.set('Produto criado com sucesso!');
          form.resetForm();
          setTimeout(() => this.router.navigate(['/produtos']), 1200);
        },
        error: (err) => {
          this.logger.error('[ProdutoForm] Erro ao criar produto', err);
          this.mensagem.set('Erro ao criar produto. Tente novamente.');
        },
      });
  }

  onReturnToList() {
    this.router.navigate(['/produtos']);
  }
}