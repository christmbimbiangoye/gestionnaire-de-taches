<?php

return [
    'required' => 'Le champ :attribute est obligatoire.',
    'string' => 'Le champ :attribute doit être un texte.',
    'email' => 'Le champ :attribute doit être une adresse e-mail valide.',
    'unique' => 'Cette valeur du champ :attribute est déjà utilisée.',
    'confirmed' => 'La confirmation du champ :attribute ne correspond pas.',
    'in' => 'La valeur du champ :attribute est invalide.',
    'date_format' => 'Le champ :attribute doit être une date valide.',
    'max' => ['string' => 'Le champ :attribute ne doit pas dépasser :max caractères.'],
    'min' => ['string' => 'Le champ :attribute doit contenir au moins :min caractères.'],
    'password' => [
        'letters' => 'Le champ :attribute doit contenir au moins une lettre.',
        'numbers' => 'Le champ :attribute doit contenir au moins un chiffre.',
    ],
    'attributes' => [
        'name' => 'nom', 'email' => 'e-mail', 'password' => 'mot de passe',
        'title' => 'titre', 'due_date' => 'échéance',
    ],
];
