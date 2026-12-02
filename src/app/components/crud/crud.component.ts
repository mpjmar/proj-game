import { Component, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormControl,
  FormGroupDirective,
  Validators,
  FormGroup,
} from '@angular/forms';
import { GameService } from '../../services/game.service';
import { Game } from '../../models/game';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-crud',
  imports: [ReactiveFormsModule],
  templateUrl: './crud.component.html',
  styleUrl: './crud.component.css',
})
export class CrudComponent {
  private gameService = inject(GameService);

  games: Game[] = [];
  successMessage = '';
  errorMessage = '';

  gameFormGroup = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(40),
      ],
    }),
    genre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    platform: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    price: new FormControl(0, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(0.01),
        Validators.max(100),
      ],
    }),
    stock: new FormControl(0, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(0),
        Validators.max(999),
        Validators.pattern(/^\d+$/),
      ],
    }),
  });

  game: Game = {
    title: '',
    genre: '',
    platform: '',
    price: 0,
    stock: 0,
  };

  ngOnInit(): void {
    this.loadGames();
  }

  loadGames(): void {
    this.gameService.getGames().subscribe((games) => {
      this.games = games;
    });
  }

  editGame(game: Game): void {
    this.game = { ...game };
    this.gameFormGroup.patchValue({
      title: game.title,
      genre: game.genre,
      platform: game.platform,
      price: game.price,
      stock: game.stock,
    });
  }

  saveGame(gameForm: FormGroupDirective): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.gameFormGroup.markAllAsTouched();

    if (this.gameFormGroup.invalid) {
      return;
    }

    const newGame = this.gameFormGroup.getRawValue();
    const payload: Game = {
      ...newGame,
      id: this.game.id,
    };

    const request$ = this.game.id
      ? this.gameService.updateGame(payload)
      : this.gameService.createGame(payload);

    request$.subscribe({
      next: () => {
        this.successMessage = this.game.id
          ? 'Videojuego actualizado correctamente'
          : 'Videojuego creado correctamente';
        this.loadGames();
        this.resetAll(gameForm);
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error al guardar el videojuego:', error);
        this.errorMessage =
          'No se pudo guardar el videojuego. Comprueba la conexión e inténtalo de nuevo.';
      },
    });
  }

  resetAll(gameForm: FormGroupDirective): void {
    this.game = {
      title: '',
      genre: '',
      platform: '',
      price: 0,
      stock: 0,
    };
    gameForm.resetForm({
      title: '',
      genre: '',
      platform: '',
      price: 0,
      stock: 0,
    });
  }
}
