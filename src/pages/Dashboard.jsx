import React, { useState, useEffect } from "react";
import { customApi, createPageUrl } from "@/utils";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  Play,
  Zap,
  Download
} from "lucide-react";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    customApi.auth.isAuthenticated().then(isAuth => {
      if (!isAuth) {
        navigate(createPageUrl("Landing"));
      } else {
        customApi.auth.me().then(setUser).catch(() => {
          navigate(createPageUrl("Landing"));
        });
      }
    });
  }, [navigate]);

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons'],
    queryFn: () => customApi.lessons.list('order'),
    initialData: [],
  });

  const { data: progress = [] } = useQuery({
    queryKey: ['progress', user?.email],
    queryFn: () => user ? customApi.progress.list(user.email) : [],
    enabled: !!user,
    initialData: [],
  });

  const getTotalProgress = () => {
    if (lessons.length === 0) return 0;
    const completedLessons = lessons.filter(lesson =>
      progress.some(p => p.lesson_id === lesson.id && p.completed)
    );
    return Math.round((completedLessons.length / lessons.length) * 100);
  };

  const getModuleProgress = (moduleId) => {
    const moduleLessons = lessons.filter(l => l.module === moduleId);
    if (moduleLessons.length === 0) return 0;

    const completedLessons = moduleLessons.filter(lesson =>
      progress.some(p => p.lesson_id === lesson.id && p.completed)
    );

    return Math.round((completedLessons.length / moduleLessons.length) * 100);
  };

  const modules = [
    {
      id: "introduccion",
      title: "Introducción",
      icon: BookOpen,
      color: "from-cyan-500 to-blue-500"
    },
    {
      id: "proyecto_1",
      title: "Proyecto 1",
      icon: Zap,
      color: "from-purple-500 to-pink-500"
    },
    {
      id: "proyecto_2",
      title: "Proyecto 2",
      icon: Award,
      color: "from-green-500 to-emerald-500"
    }
  ];

  const totalProgress = getTotalProgress();
  const completedLessons = lessons.filter(lesson =>
    progress.some(p => p.lesson_id === lesson.id && p.completed)
  ).length;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            ¡Hola, {user.full_name || 'Estudiante'}!
          </h1>
          <p className="text-slate-600">Continúa con tu aprendizaje en Electrónica + IA</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Progreso Total
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-cyan-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900 mb-2">
                {totalProgress}%
              </div>
              <Progress value={totalProgress} className="h-2" />
              <p className="text-xs text-slate-500 mt-2">
                {completedLessons} de {lessons.length} lecciones completadas
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Tiempo Estimado
              </CardTitle>
              <Clock className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900 mb-2">
                {lessons.reduce((acc, l) => acc + (l.duration_minutes || 0), 0)} min
              </div>
              <p className="text-xs text-slate-500">
                Contenido total del curso
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Certificación
              </CardTitle>
              <Award className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900 mb-2">
                {totalProgress >= 100 ? '✓' : '—'}
              </div>
              <p className="text-xs text-slate-500">
                {totalProgress >= 100 
                  ? 'Certificado disponible' 
                  : 'Completa el curso para obtenerlo'}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Módulos del Curso</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {modules.map((module) => {
              const ModuleIcon = module.icon;
              const moduleProgress = getModuleProgress(module.id);
              const moduleLessons = lessons.filter(l => l.module === module.id);

              return (
                <Card 
                  key={module.id}
                  className="bg-white border-slate-200 hover:shadow-lg transition-all duration-300 cursor-pointer"
                  onClick={() => navigate(createPageUrl("Curso", { module: module.id }))}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${module.color} shadow-md`}>
                        <ModuleIcon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-slate-900">{module.title}</CardTitle>
                        <p className="text-sm text-slate-500">{moduleLessons.length} lecciones</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Progress value={moduleProgress} className="h-2" />
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">
                          {moduleProgress}% completado
                        </span>
                        {moduleProgress === 100 ? (
                          <Badge className="bg-green-500/20 text-green-600 border-green-500/30">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Completado
                          </Badge>
                        ) : (
                          <Badge className="bg-cyan-500/20 text-cyan-600 border-cyan-500/30">
                            <Play className="w-3 h-3 mr-1" />
                            En progreso
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <Download className="w-5 h-5 text-cyan-600" />
              Recursos Disponibles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              Accede a códigos fuente, esquemas, datasheets y más recursos descargables
            </p>
            <Button 
              onClick={() => navigate(createPageUrl("Descargas"))}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Ver Descargas
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
