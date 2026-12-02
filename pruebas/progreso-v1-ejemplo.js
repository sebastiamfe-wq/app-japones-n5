/*
 * progreso-v1-ejemplo.js — Un progreso de EJEMPLO con el formato 1 (el de la
 * app 1.0.x), tal como lo exporta «Pasar el progreso → Exportar».
 * Es el mismo contenido que progreso-v1-ejemplo.json (este .js existe para
 * que las pruebas funcionen también en el navegador abriendo el archivo).
 *
 * Las pruebas de migración comprueban que, al pasar al formato nuevo, se
 * conserva TODO lo que hay aquí. Si algún día cambias el formato otra vez,
 * deja este archivo como está y añade uno nuevo (progreso-v2-ejemplo…).
 */
(function (App) {
  'use strict';
  App.testFixtures = App.testFixtures || {};
  App.testFixtures.progressV1 = {
 "app": "nihongo-no-michi",
 "formatVersion": 1,
 "exportedAt": "2026-12-01T22:10:00.000Z",
 "data": {
  "formatVersion": 1,
  "createdAt": "2026-11-20",
  "settings": {
   "onboarded": true,
   "dailyMinutes": 60,
   "romaji": {
    "hiragana": "tocar",
    "katakana": "siempre"
   },
   "romajiTipSeen": {
    "hiragana": true,
    "katakana": false
   },
   "fontSize": "grande",
   "theme": "oscuro",
   "voiceRate": 0.8
  },
  "cards": {
   "kana:あ": {
    "stage": 4,
    "due": "2026-12-15",
    "correctDays": [
     "2026-11-20",
     "2026-11-21",
     "2026-11-24",
     "2026-12-01"
    ],
    "reps": 9,
    "lapses": 1,
    "addedAt": "2026-11-20",
    "lastSeen": "2026-12-01",
    "masteredAt": "2026-11-24"
   },
   "kana:い": {
    "stage": 3,
    "due": "2026-12-08",
    "correctDays": [
     "2026-11-20",
     "2026-11-22",
     "2026-12-01"
    ],
    "reps": 6,
    "lapses": 0,
    "addedAt": "2026-11-20",
    "lastSeen": "2026-12-01",
    "masteredAt": "2026-12-01"
   },
   "kana:か": {
    "stage": 1,
    "due": "2026-12-02",
    "correctDays": [
     "2026-12-01"
    ],
    "reps": 3,
    "lapses": 2,
    "addedAt": "2026-11-25",
    "lastSeen": "2026-12-01",
    "masteredAt": null
   },
   "kana:きゃ": {
    "stage": 0,
    "due": "2026-12-01",
    "correctDays": [],
    "reps": 1,
    "lapses": 1,
    "addedAt": "2026-12-01",
    "lastSeen": "2026-12-01",
    "masteredAt": null
   }
  },
  "lessons": {
   "escritura-1": {
    "done": true,
    "doneAt": "2026-11-20",
    "step": 0
   },
   "hira-a": {
    "done": true,
    "doneAt": "2026-11-20",
    "step": 0
   },
   "hira-ka": {
    "done": true,
    "doneAt": "2026-11-25",
    "step": 0
   },
   "hira-sa": {
    "done": false,
    "doneAt": null,
    "step": 3
   }
  },
  "days": {
   "2026-11-20": {
    "min": 42.5,
    "ans": 30,
    "ok": 25
   },
   "2026-11-21": {
    "min": 15,
    "ans": 12,
    "ok": 12
   },
   "2026-12-01": {
    "min": 61,
    "ans": 55,
    "ok": 47
   }
  },
  "goals": {
   "current": {
    "week": "2026-11-30",
    "type": "lecciones",
    "target": 3,
    "doneAt": null
   },
   "completed": 1,
   "history": [
    {
     "week": "2026-11-16",
     "type": "dias",
     "target": 4,
     "achieved": true
    },
    {
     "week": "2026-11-23",
     "type": "lecciones",
     "target": 5,
     "achieved": false
    }
   ]
  },
  "stamps": {
   "primer-paso": "2026-11-20",
   "fila-hira-a": "2026-11-20",
   "fila-hira-ka": "2026-11-25",
   "primer-repaso": "2026-11-21"
  },
  "plan": {
   "date": "2026-12-01",
   "blocks": {
    "repaso": true,
    "leccion": true,
    "practica": false
   },
   "completed": false
  },
  "counters": {
   "reviews": 6,
   "paper": 14,
   "plans": 2
  },
  "placement": {
   "done": true,
   "date": "2026-11-20"
  }
 }
};
})(window.App = window.App || {});
