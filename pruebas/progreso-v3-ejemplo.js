/*
 * progreso-v3-ejemplo.js — Un progreso de EJEMPLO con el formato 3 (el de la
 * app 1.2.0), tal como lo exporta «Pasar el progreso → Exportar»: con TODA la
 * Fase 1 terminada (así, al actualizar, se abren Vocabulario y Gramática),
 * estadísticas del Dōjō, la meta diaria desactivada y días con la meta cumplida.
 * Es el mismo contenido que progreso-v3-ejemplo.json (este .js existe para
 * que las pruebas funcionen también en el navegador).
 *
 * Las pruebas de migración comprueban que, al pasar al formato 4, se
 * conserva TODO lo que hay aquí. No lo cambies: si el formato cambia otra
 * vez, añade un progreso-v4-ejemplo.
 */
(function (App) {
  App.testFixtures = App.testFixtures || {};
  App.testFixtures.progressV3 = {
   "app": "nihongo-no-michi",
   "formatVersion": 3,
   "exportedAt": "2026-12-03T20:00:00.000Z",
   "data": {
    "formatVersion": 3,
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
     "voiceRate": 0.8,
     "dailyGoalOn": false,
     "reviewCard": true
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
     },
     "kana:ア": {
      "stage": 5,
      "due": "2027-01-01",
      "correctDays": [
       "2026-11-25",
       "2026-11-27",
       "2026-12-01"
      ],
      "reps": 7,
      "lapses": 0,
      "addedAt": "2026-11-25",
      "lastSeen": "2026-12-01",
      "masteredAt": "2026-12-01"
     },
     "kana:ン": {
      "stage": 2,
      "due": "2026-12-04",
      "correctDays": [
       "2026-12-01"
      ],
      "reps": 3,
      "lapses": 1,
      "addedAt": "2026-11-29",
      "lastSeen": "2026-12-01",
      "masteredAt": null
     }
    },
    "lessons": {
     "escritura-1": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "hira-a": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "hira-ka": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "hira-sa": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "hira-ta": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "hira-na": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "hira-ha": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "hira-ma": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "hira-ya": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "hira-ra": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "hira-wa": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "hira-parecidos": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "hira-tenten": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "hira-maru": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "hira-combi-1": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "hira-combi-2": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "hira-sokuon": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "hira-particulas": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "hira-palabras": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "kata-intro": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "kata-a": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "kata-ka": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "kata-sa": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "kata-ta": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "kata-na": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "kata-ha": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "kata-ma": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "kata-ya": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "kata-ra": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "kata-wa": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "kata-parecidos": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "kata-tenten": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "kata-maru": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "kata-combi-1": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "kata-combi-2": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "kata-largas": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "kata-extranjeros": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "kata-palabras": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "pron-vocales": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "pron-u-muda": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "pron-largas": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "pron-tsu-n": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
     },
     "pron-r": {
      "done": true,
      "doneAt": "2026-12-01",
      "step": 0
     },
     "pron-acento": {
      "done": true,
      "doneAt": "2026-12-02",
      "step": 0
     },
     "pron-errores": {
      "done": true,
      "doneAt": "2026-12-03",
      "step": 0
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
     },
     "2026-12-03": {
      "min": 42.5,
      "ans": 61,
      "ok": 55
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
     "plan-completo": "2026-11-25",
     "pronunciacion": "2026-12-03"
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
     "reviews": 11,
     "paper": 20,
     "plans": 4
    },
    "placement": {
     "done": true,
     "date": "2026-11-20"
    },
    "dojo": {
     "answered": 33,
     "correct": 26,
     "sessions": 3,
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
      },
      "kata-confusos": {
       "ans": 10,
       "ok": 8,
       "first": "2026-12-03",
       "last": "2026-12-03",
       "days": {
        "2026-12-03": [
         10,
         8
        ]
       }
      }
     }
    },
    "dailyGoalDays": [
     "2026-11-28",
     "2026-12-02"
    ]
   }
  };
})(window.App = window.App || {});
