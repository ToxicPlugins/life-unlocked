// Registreert alle talen. Nieuwe taal: importeer hier het taalbestand en roep registerLanguage aan.
import { registerLanguage } from '../core/i18n.js';
import { dict } from './nl.js';
import { events, ambient } from './nl.events.js';

registerLanguage('nl', { name: 'Nederlands', dict: { ...dict, ...ambient }, events });
