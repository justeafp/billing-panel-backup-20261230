<?php

return [
    'email' => [
        'title' => 'Perbarui email',
        'updated' => 'Alamat emailmu telah diperbarui.',
    ],
    'password' => [
        'title' => 'Ganti kata sandi',
        'requirements' => 'Kata sandi baru minimal 8 karakter.',
        'updated' => 'Kata sandimu telah diperbarui.',
    ],
    'two_factor' => [
        'button' => 'Atur Autentikasi 2-Faktor',
        'disabled' => 'Autentikasi dua faktor telah dinonaktifkan di akunmu. Kamu tidak akan diminta token saat masuk lagi.',
        'enabled' => 'Autentikasi dua faktor telah diaktifkan di akunmu! Mulai sekarang, saat masuk kamu wajib memasukkan kode dari perangkatmu.',
        'invalid' => 'Token yang dimasukkan tidak valid.',
        'setup' => [
            'title' => 'Atur autentikasi dua faktor',
            'help' => 'Tidak bisa memindai kode? Masukkan kode di bawah ini ke aplikasimu:',
            'field' => 'Masukkan token',
        ],
        'disable' => [
            'title' => 'Nonaktifkan autentikasi dua faktor',
            'field' => 'Masukkan token',
        ],
    ],
];
