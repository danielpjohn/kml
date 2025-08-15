// tileData.ts
import {
  BarChart3, Camera, Sword, Users, Grid, RotateCw, Bell, Calendar,
  Book, Glasses, FlaskConical, Settings, FileText, Home, Activity,
  FileBarChart2, UserCog, Eye, AlertCircle, Clock,
  Layers, FlaskRound, Sliders, FileSearch
} from 'lucide-react';

export const tiles = [
  {
    title: 'Dashboard',
    links: [
      { name: 'Management Review Dashboard', path: '/management', icon: Home },
      { name: 'Advance Manpower Planning Dashboard', path: '/advance', icon: Activity },
    ],
    icon: BarChart3,
    statusText: 'Live',
    borderTopColor: 'border-t-blue-500',
    iconColor: 'text-white',
    iconBgColor: 'bg-blue-600',
  },
  {
    title: 'Planning',
    links: [
      { name: 'Planning', path: '/planning', icon: FileBarChart2 },
      { name: 'Plan', path: '/plan', icon: FileBarChart2 },
    ],
    icon: Camera,
    statusText: 'Updated',
    borderTopColor: 'border-t-purple-500',
    iconColor: 'text-white',
    iconBgColor: 'bg-purple-600',
  },
  {
    title: 'Process Dojo',
    links: [
      { name: 'Process Dojo', path: '/level-training', icon: UserCog },
      { name: 'Quiz Results', path: '/quiz-results', icon: FileBarChart2 },
    ],
    icon: Sword,
    statusText: 'Active',
    borderTopColor: 'border-t-blue-900',
    iconColor: 'text-white',
    iconBgColor: 'bg-blue-900',
  },
];