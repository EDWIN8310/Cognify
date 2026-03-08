import { Menu, Search, Bell, User } from 'lucide-react';
import { useApp } from '../../App';
import { useNavigate } from 'react-router-dom';

export default function TopBar({ onToggleSidebar }) {
    const { user } = useApp();
    const navigate = useNavigate();

    return (
        <header className="h-16 border-b border-dark-600/50 bg-dark-800/80 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 flex-shrink-0">
            <div className="flex items-center gap-3">
                <button
                    onClick={onToggleSidebar}
                    className="p-2 rounded-xl text-dark-300 hover:text-dark-100 hover:bg-dark-700/50 transition-all md:hidden"
                >
                    <Menu size={20} />
                </button>
                <div className="relative hidden sm:block">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                    <input
                        type="text"
                        placeholder="Search your notes..."
                        className="input-field pl-9 w-64 lg:w-80 text-sm bg-dark-700/50"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button className="p-2 rounded-xl text-dark-300 hover:text-dark-100 hover:bg-dark-700/50 transition-all relative">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent-pink rounded-full" />
                </button>
                <button
                    onClick={() => navigate(user ? '/settings' : '/login')}
                    className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-dark-700/50 transition-all"
                >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center">
                        <User size={16} className="text-white" />
                    </div>
                    <span className="text-sm font-medium text-dark-200 hidden sm:block">
                        {user?.displayName || 'Guest'}
                    </span>
                </button>
            </div>
        </header>
    );
}
