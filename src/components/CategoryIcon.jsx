import React from 'react';
import {
  Shovel,
  Tractor,
  Layers,
  MoveHorizontal,
  Truck,
  Construction,
  RefreshCw,
  Zap,
  Disc,
  Sprout,
  Wrench,
} from 'lucide-react';

const ICON_MAP = {
  Shovel,
  Tractor,
  Layers,
  MoveHorizontal,
  Truck,
  Construction,
  RefreshCw,
  Zap,
  Disc,
  Sprout,
  Wrench,
};

export default function CategoryIcon({ name, className = 'w-5 h-5' }) {
  const IconComponent = ICON_MAP[name] || Construction;
  return <IconComponent className={className} />;
}
