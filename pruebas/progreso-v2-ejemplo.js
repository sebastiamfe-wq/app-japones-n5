/*
 * progreso-v2-ejemplo.js — Un progreso de EJEMPLO con el formato 2 (el de la
 * app 1.1.0), tal como lo exporta «Pasar el progreso → Exportar»: con
 * estadísticas del Dōjō y un plan de «Hoy te toca» completo el último día.
 * Es el mismo contenido que progreso-v2-ejemplo.json (este .js existe para
 * que las pruebas funcionen también en el navegador abriendo el archivo).
 *
 * Las pruebas de migración comprueban que, al pasar al formato 3, se
 * conserva TODO lo que hay aquí. No lo cambies: si el formato cambia otra
 * vez, añade un progreso-v3-ejemplo.
 */
(function (App) {
  'use strict';
  App.testFixtures = App.testFixtures || {};
  App.testFixtures.progressV2 = {
 "app": "nihongo-no-michi",
 "formatVersion": 2,
 "exportedAt": "2026-12-02T21:30:00.000Z",
 "data": {
  "formatVersion": 2,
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
    "done": true,
    "doneAt": "2026-12-02",
    "step": 0
   },
   "hira-ta": {
    "done": false,
    "doneAt": null,
    "step": 2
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
   },
   "2026-12-02": {
    "min": 95.5,
    "ans": 80,
    "ok": 70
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
   "primer-repaso": "2026-11-21",
   "plan-completo": "2026-11-25"
  },
  "plan": {
   "date": "2026-12-02",
   "blocks": {
    "repaso": true,
    "leccion": true,
    "practica": true,
    "escritura": true,
    "prueba": true
   },
   "completed": true
  },
  "counters": {
   "reviews": 9,
   "paper": 20,
   "plans": 3
  },
  "placement": {
   "done": true,
   "date": "2026-11-20"
  },
  "dojo": {
   "answered": 23,
   "correct": 18,
   "sessions": 2,
   "amount": 20,
   "topics": {
    "hira-confusos": {
     "ans": 15,
     "ok": 11,
     "first": "2026-12-01",
     "last": "2026-12-02",
     "days": {
      "2026-12-01": [
       8,
       5
      ],
      "2026-12-02": [
       7,
       6
      ]
     }
    },
    "tsu-largas": {
     "ans": 8,
     "ok": 7,
     "first": "2026-12-02",
     "last": "2026-12-02",
     "days": {
      "2026-12-02": [
       8,
       7
      ]
     }
    }
   }
  }
 }
};
})(window.App = window.App || {});
