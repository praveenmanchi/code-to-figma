import { stress } from './stress';
void stress().then((r) => parent.postMessage({ probe: `${location.origin} | ${r}` }, '*'), (e) => parent.postMessage({ probe: `ERR ${e}` }, '*'));
