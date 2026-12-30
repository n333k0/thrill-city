// One bundle, two pages: <body data-ride="front"> (Front row) and <body data-ride="ticket"> (The ticket). Each one rides the In the loop track in its own colours.
import { front } from './front.js';
import { ticket } from './ticket.js';
(document.body.dataset.ride === 'ticket' ? ticket : front)();
