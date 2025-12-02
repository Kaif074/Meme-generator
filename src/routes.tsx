import EmojiGenerator from './pages/EmojiGenerator';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Emoji Generator',
    path: '/',
    element: <EmojiGenerator />
  }
];

export default routes;
