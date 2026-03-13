import { Outlet } from 'react-router-dom';
import '../styles/global.css';
import Sidebar from './SideBar';

export default function Layout() {
    return (
        <div className="flex min-h-screen bg-gray-100">
            <Sidebar />
            <main className="flex-1">
                <Outlet />
            </main>
        </div>
    );
}