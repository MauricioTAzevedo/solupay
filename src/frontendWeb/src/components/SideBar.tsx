import { NavLink } from 'react-router-dom';
import { Search } from 'lucide-react';
import LogoSolupay from '../assets/logo.svg?react';

function Sidebar() {
    const menuItems = [
        { name: 'Home', path: '/' },
        { name: 'Contas', path: '/contas' },
        { name: 'Objetivos', path: '/objetivos' },
        { name: 'Investimentos', path: '/investimentos' },
        { name: 'Grupos', path: '/grupos' },
        { name: 'Categoria', path: '/categoria' },
        { name: 'Configurações', path: '/configurar' }
    ];

    return (
        <aside className="w-90 bg-[#40B26D] text-white p-6 flex flex-col gap-8 md:flex">

            <div className="flex justify-center flex-shrink-0">
                <LogoSolupay
                    className="h-48 w-auto text-gray-900"
                />
            </div>

            <div className="relative flex-shrink-0">
                <input
                    type="text"
                    placeholder="Pesquisar..."
                    className="w-full pl-4 pr-10 py-2 rounded-lg bg-white text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#2A7D4C]"
                />
                <Search size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
            </div>

            <div className="flex-1 flex flex-col">
                <nav className="flex flex-col gap-3 overflow-y-auto pr-2 mb-60">
                    {menuItems.map(item => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `p-3 text-center rounded-md text-lg font-bold transition-colors duration-200 flex-shrink-0 ${isActive
                                    ? 'bg-[#051634] text-white'
                                    : 'bg-white text-gray-800 hover:bg-[#051634] hover:text-white'
                                }`
                            }
                        >
                            {item.name}
                        </NavLink>
                    ))}
                </nav>
            </div>
        </aside>
    );
}

export default Sidebar;