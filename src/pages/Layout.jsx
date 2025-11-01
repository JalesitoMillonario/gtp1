

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Download,
  Zap,
  Menu,
  LogOut,
  CircuitBoard,
  User,
  Settings,
  Award,
  TrendingUp,
  Video,
  Sparkles
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import SplashScreen from "@/components/SplashScreen";
import { customApi, createPageUrl } from "@/utils";

const modules = [
  {
    id: "introduccion",
    title: "Introducción",
    icon: BookOpen,
    gradient: "from-cyan-500 to-blue-500"
  },
  {
    id: "proyecto_1",
    title: "Proyecto 1",
    icon: Zap,
    gradient: "from-purple-500 to-pink-500"
  },
  {
    id: "proyecto_2",
    title: "Proyecto 2",
    icon: CircuitBoard,
    gradient: "from-green-500 to-emerald-500"
  }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  const isLandingPage = currentPageName === 'Landing' || location.pathname === '/';

  if (isLandingPage) {
    return <>{children}</>;
  }

  const [user, setUser] = useState(null);
  const [showSplash, setShowSplash] = useState(false);
  const [userLoaded, setUserLoaded] = useState(false);

  useEffect(() => {
    customApi.auth.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setUserLoaded(true));
  }, []);

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons'],
    queryFn: () => customApi.lessons.list('order'),
    initialData: [],
    enabled: userLoaded,
  });

  const { data: progress = [] } = useQuery({
    queryKey: ['progress', user?.email],
    queryFn: () => user ? customApi.progress.list(user.email) : [],
    enabled: !!user,
    initialData: [],
  });

  const getModuleProgress = (moduleId) => {
    const moduleLessons = lessons.filter(l => l.module === moduleId);
    if (moduleLessons.length === 0) return 0;

    const completedLessons = moduleLessons.filter(lesson =>
      progress.some(p => p.lesson_id === lesson.id && p.completed)
    );

    return Math.round((completedLessons.length / moduleLessons.length) * 100);
  };

  const getTotalProgress = () => {
    if (lessons.length === 0) return 0;
    const completedLessons = lessons.filter(lesson =>
      progress.some(p => p.lesson_id === lesson.id && p.completed)
    );
    return Math.round((completedLessons.length / lessons.length) * 100);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleLogout = () => {
    customApi.auth.logout(createPageUrl("Landing"));
  };

  return (
    <>
      <AnimatePresence>
        {showSplash && (
          <SplashScreen onComplete={() => setShowSplash(false)} />
        )}
      </AnimatePresence>

      <SidebarProvider>
        <style>{`
          :root {
            --sidebar-background: 255 255 255;
            --sidebar-foreground: 15 23 42;
            --sidebar-border: 226 232 240;
          }
        `}</style>

        <div className="min-h-screen flex w-full bg-gradient-to-br from-gray-50 to-slate-100">
          <Sidebar className="border-r border-slate-200 bg-white">
            <SidebarHeader className="border-b border-slate-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68fa08262087c0b6826136b3/85babb091_images2.png"
                  alt="Bobinados Dumalek"
                  className="h-12 w-12 object-cover rounded-full border-2 border-cyan-400 shadow-lg"
                />
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Electrónica + IA</h2>
                  <p className="text-xs text-slate-600">Masterclass</p>
                </div>
              </div>

              {user && (
                <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl border border-cyan-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs text-slate-600 flex items-center gap-2">
                      <TrendingUp className="w-3 h-3" />
                      Progreso Total
                    </div>
                    <Badge className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-0">
                      {getTotalProgress()}%
                    </Badge>
                  </div>
                  <Progress value={getTotalProgress()} className="h-2.5" />
                </div>
              )}
            </SidebarHeader>

            <SidebarContent className="p-4">
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Principal
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-2">
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        asChild
                        className={`rounded-xl border hover:bg-slate-50 transition-colors ${
                          currentPageName === 'Dashboard'
                            ? 'bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-300'
                            : 'border-slate-200 hover:border-cyan-300'
                        }`}
                      >
                        <Link to={createPageUrl("Dashboard")} className="flex items-center gap-3 px-4 py-3">
                          <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 shadow-md">
                            <TrendingUp className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-slate-900">Dashboard</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-3 flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Módulos del Curso
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-2">
                    {modules.map((module) => {
                      const ModuleIcon = module.icon;
                      const moduleProgress = user ? getModuleProgress(module.id) : 0;
                      const moduleLessons = lessons.filter(l => l.module === module.id);

                      const queryParams = new URLSearchParams(location.search);
                      const activeModuleId = queryParams.get('module');
                      const isActive = location.pathname.includes('Curso') && activeModuleId === module.id;

                      return (
                        <SidebarMenuItem key={module.id}>
                          <Link
                            to={createPageUrl("Curso", { module: module.id })}
                            className="block"
                          >
                            <div className={`group relative p-4 rounded-xl transition-all duration-300 border ${
                              isActive
                                ? 'bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-300 shadow-sm'
                                : 'border-slate-200 hover:border-cyan-300 hover:bg-slate-50'
                            }`}>
                              <div className="flex items-center gap-3 mb-3">
                                <div className={`p-2.5 rounded-lg bg-gradient-to-br ${module.gradient} shadow-md`}>
                                  <ModuleIcon className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                  <div className="font-semibold text-slate-900 text-sm">{module.title}</div>
                                  <div className="text-xs text-slate-500">{moduleLessons.length} lecciones</div>
                                </div>
                                {user && moduleProgress === 100 && (
                                  <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 shadow-md">
                                    ✓
                                  </Badge>
                                )}
                              </div>
                              {user && (
                                <div className="space-y-1.5">
                                  <Progress value={moduleProgress} className="h-2" />
                                  <div className="flex justify-between text-xs">
                                    <span className="text-slate-500">Completado</span>
                                    <span className={`font-semibold ${
                                      moduleProgress === 100 ? 'text-green-600' : 'text-cyan-600'
                                    }`}>
                                      {moduleProgress}%
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </Link>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-3">
                  Recursos
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-2">
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        asChild
                        className={`rounded-xl border hover:bg-slate-50 transition-colors ${
                          currentPageName === 'Descargas'
                            ? 'bg-gradient-to-r from-purple-50 to-pink-50 border-purple-300'
                            : 'border-slate-200 hover:border-purple-300'
                        }`}
                      >
                        <Link to={createPageUrl("Descargas")} className="flex items-center gap-3 px-4 py-3">
                          <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 shadow-md">
                            <Download className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-slate-900">Descargas</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              {userLoaded && (
                <SidebarGroup>
                  <SidebarGroupLabel className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-3 flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Administración
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu className="space-y-2">
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          className={`rounded-xl border hover:bg-slate-50 transition-colors ${
                            currentPageName === 'GestionarVideos'
                              ? 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-300'
                              : 'border-slate-200 hover:border-orange-300'
                          }`}
                        >
                          <Link to={createPageUrl("GestionarVideos")} className="flex items-center gap-3 px-4 py-3">
                            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 shadow-md">
                              <Video className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-medium text-slate-900">Gestionar Videos</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          className={`rounded-xl border hover:bg-slate-50 transition-colors ${
                            currentPageName === 'GestionarArchivos'
                              ? 'bg-gradient-to-r from-purple-50 to-pink-50 border-purple-300'
                              : 'border-slate-200 hover:border-purple-300'
                          }`}
                        >
                          <Link to={createPageUrl("GestionarArchivos")} className="flex items-center gap-3 px-4 py-3">
                            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 shadow-md">
                              <Download className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-medium text-slate-900">Gestionar Archivos</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              )}
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200 p-4">
              {user ? (
                <div className="space-y-2">
                  <Link to={createPageUrl("Perfil")}>
                    <div className={`group flex items-center gap-3 p-3 bg-slate-50 rounded-xl border transition-all duration-300 cursor-pointer hover:bg-slate-100 ${
                      currentPageName === 'Perfil' ? 'border-cyan-300 bg-cyan-50' : 'border-slate-200'
                    }`}>
                      <Avatar className="w-11 h-11 border-2 border-cyan-300">
                        <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-bold">
                          {getInitials(user.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 text-sm truncate">{user.full_name || 'Usuario'}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      </div>
                      <User className="w-4 h-4 text-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      asChild
                      variant="outline"
                      className="border-slate-300 hover:bg-slate-100 text-slate-900"
                    >
                      <Link to={createPageUrl("Configuracion")}>
                        <Settings className="w-4 h-4 mr-2" />
                        Ajustes
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleLogout}
                      className="border-slate-300 hover:bg-red-50 hover:border-red-300 text-slate-900 hover:text-red-600"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Salir
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Button
                    onClick={() => window.location.href = createPageUrl("Landing")}
                    className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white"
                  >
                    Iniciar Sesión
                  </Button>
                  <Button
                    onClick={() => window.location.href = createPageUrl("Landing")}
                    variant="outline"
                    className="w-full border-slate-300 hover:bg-slate-100 text-slate-900"
                  >
                    Registrarse
                  </Button>
                </div>
              )}
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col">
            <header className="bg-white border-b border-slate-200 px-6 py-4 md:hidden">
              <div className="flex items-center justify-between">
                <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200 text-slate-900">
                  <Menu className="w-5 h-5" />
                </SidebarTrigger>
              </div>
            </header>

            <div className="flex-1 overflow-auto">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </>
  );
}

