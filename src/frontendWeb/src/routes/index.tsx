import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import HomePage from '../pages/HomePage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '*',
    element: (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center' 
      }}>
        <h1>Página Não Encontrada</h1>
        <p>A página que você está procurando não existe.</p>
      </div>
    ),
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}