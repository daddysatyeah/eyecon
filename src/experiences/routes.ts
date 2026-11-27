import { perspectives } from '../library';
import { soundscapes } from './soundscapes';

export type Destination = 'home' | 'explore' | 'live' | 'studio' | 'beyond-sight';
export type Route = { screen: Exclude<Destination, 'beyond-sight'> } | { screen: 'vision'; id: string } | { screen: 'beyond-sight'; environment?: string };

export function readRoute(): Route {
  const hash = window.location.hash;
  if (hash.startsWith('#vision/')) {
    const id = hash.slice(8);
    if (perspectives.some(item => item.id === id)) return { screen: 'vision', id };
  }
  if (hash.startsWith('#beyond-sight/')) {
    const environment = hash.slice('#beyond-sight/'.length);
    if (soundscapes.some(item => item.id === environment)) return { screen: 'beyond-sight', environment };
  }
  switch (hash) {
    case '#explore': return { screen: 'explore' };
    case '#live': return { screen: 'live' };
    case '#studio': return { screen: 'studio' };
    case '#beyond-sight': return { screen: 'beyond-sight' };
    default: return { screen: 'home' };
  }
}

export function routeHash(route: Route) {
  if (route.screen === 'beyond-sight' && route.environment) return `#beyond-sight/${route.environment}`;
  return route.screen === 'home' ? '' : route.screen === 'vision' ? `#vision/${route.id}` : `#${route.screen}`;
}

export function liveConnectionUrl() {
  try {
    const configured = import.meta.env.VITE_EYECON_PUBLIC_URL as string | undefined;
    const target = configured ? new URL(configured) : new URL('.', document.baseURI);
    if (target.protocol !== 'https:' || target.username || target.password ||
        /^(localhost|.*\.localhost|127\..*|\[::1\]|0\.0\.0\.0)$/i.test(target.hostname)) return undefined;
    if (configured && !target.pathname.endsWith('/') && !target.pathname.endsWith('/index.html')) target.pathname += '/';
    target.hash = 'live';
    return target.href;
  } catch {
    return undefined;
  }
}
