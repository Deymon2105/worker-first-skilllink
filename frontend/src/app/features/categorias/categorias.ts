import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Categoria } from '../../core/models';
import { CatalogoService } from '../../core/services/catalogo.service';
import { IconoCategoria } from '../../shared/icono-categoria';

@Component({
  selector: 'app-categorias',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconoCategoria],
  template: `
    <section class="page-title-bar">
      <div class="container">
        <div class="breadcrumb">
          <a routerLink="/">Inicio</a>
          <span>/</span>
          <span>Categorías</span>
        </div>
        <h1>Categorías</h1>
        <p>Explora los servicios disponibles según el tipo de trabajo que necesitas.</p>
      </div>
    </section>

    <section class="section" style="padding-top: 10px;">
      <div class="container">
        @if (cargando()) {
          <div class="loading-center"><span class="spinner"></span></div>
        } @else {
          <div class="categories-grid categories-grid-full">
            @for (categoria of categorias(); track categoria.id) {
              <a
                class="category-card"
                [routerLink]="['/servicios']"
                [queryParams]="{ categoria: categoria.slug }"
              >
                <div class="cat-icon">
                  <app-icono-categoria [slug]="categoria.slug" />
                </div>
                <h4>{{ categoria.nombre }}</h4>
                <span class="cat-count">{{ categoria.descripcion }}</span>
              </a>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class CategoriasPage implements OnInit {
  private readonly catalogo = inject(CatalogoService);
  readonly categorias = signal<Categoria[]>([]);
  readonly cargando = signal(true);

  ngOnInit(): void {
    this.catalogo.cargarCategorias().subscribe({
      next: (categorias) => {
        this.categorias.set(categorias);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
