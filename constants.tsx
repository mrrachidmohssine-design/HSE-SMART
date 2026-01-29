
import React from 'react';
import { 
  ShieldCheck, 
  Construction, 
  FlaskConical, 
  Droplets, 
  Utensils, 
  Pill 
} from 'lucide-react';
import { HSETemplate } from './types';

export const PREDEFINED_TEMPLATES: HSETemplate[] = [
  {
    id: 'generic',
    name: 'Générique HSE',
    sector: 'Multi-Industrie',
    icon: 'ShieldCheck',
    categories: [
      { name: 'Sécurité Générale', items: ['Signalisation', 'EPI', 'Voies de circulation'] },
      { name: 'Risques Physiques', items: ['Électricité', 'Machines', 'Bruit', 'Éclairage'] },
      { name: 'Environnement', items: ['Déchets', 'Produits dangereux', 'Stockage'] }
    ]
  },
  {
    id: 'btp',
    name: 'Construction / BTP',
    sector: 'Chantier',
    icon: 'Construction',
    categories: [
      { name: 'Travail en Hauteur', items: ['Chutes de hauteur', 'Échafaudages', 'Levage'] },
      { name: 'Chantier', items: ['Engins', 'Tranchées', 'Coactivité'] },
      { name: 'Protections', items: ['Protections collectives', 'Électricité chantier'] }
    ]
  },
  {
    id: 'chem',
    name: 'Chimique',
    sector: 'Industrie Chimique',
    icon: 'FlaskConical',
    categories: [
      { name: 'ATEX', items: ['Zonage', 'Matériel antidéflagrant'] },
      { name: 'Réactifs', items: ['Compatibilité', 'Douches de sécurité'] }
    ]
  },
  {
    id: 'oil',
    name: 'Pétrochimie',
    sector: 'Oil & Gas',
    icon: 'Droplets',
    categories: [
      { name: 'Process', items: ['Confinement', 'Purges'] },
      { name: 'Urgence', items: ['Plan d\'intervention', 'Moyens incendie'] }
    ]
  },
  {
    id: 'agro',
    name: 'Agroalimentaire',
    sector: 'Alimentaire',
    icon: 'Utensils',
    categories: [
      { name: 'Hygiène', items: ['Marche en avant', 'Températures'] },
      { name: 'HACCP', items: ['Points critiques', 'Traçabilité'] }
    ]
  },
  {
    id: 'pharma',
    name: 'Pharmaceutique',
    sector: 'Laboratoire',
    icon: 'Pill',
    categories: [
      { name: 'Qualité', items: ['Validation', 'Contamination croisée'] },
      { name: 'Salles Blanches', items: ['Habillage', 'Pression différentielle'] }
    ]
  }
];

export const getTemplateIcon = (iconName: string) => {
  switch (iconName) {
    case 'ShieldCheck': return <ShieldCheck className="w-6 h-6" />;
    case 'Construction': return <Construction className="w-6 h-6" />;
    case 'FlaskConical': return <FlaskConical className="w-6 h-6" />;
    case 'Droplets': return <Droplets className="w-6 h-6" />;
    case 'Utensils': return <Utensils className="w-6 h-6" />;
    case 'Pill': return <Pill className="w-6 h-6" />;
    default: return <ShieldCheck className="w-6 h-6" />;
  }
};
