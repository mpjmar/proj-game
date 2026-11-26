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

@Component({
  selector: 'app-crud',
  imports: [ReactiveFormsModule],
  templateUrl: './crud.component.html',
  styleUrl: './crud.component.css',
})
export class CrudComponent {
  private gameService = inject(GameService);

  games: Game[] = [];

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
      validators: [Validators.required, Validators.min(0.01)],
    }),
    stock: new FormControl(0, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.min(0),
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
  }

  saveGame(gameForm: NgForm): void {
    if (gameForm.invalid) {
      return;
    }

    const request$ = this.game.id
      ? this.gameService.updateGame(this.game)
      : this.gameService.createGame(this.game);

    request$.subscribe(() => {
      this.loadGames();
      gameForm.resetForm({
        title: '',
        genre: '',
        platform: '',
        price: 0,
        stock: 0,
      });
    });
  }

  cancelEdit(gameForm: NgForm): void {
    gameForm.resetForm({
      title: '',
      genre: '',
      platform: '',
      price: 0,
      stock: 0,
    });
  }
}
