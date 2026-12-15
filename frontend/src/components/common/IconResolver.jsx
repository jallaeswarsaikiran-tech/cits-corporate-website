import {
  Cloud,
  Server,
  ShieldCheck,
  Code2,
  Database,
  Cpu,
  Network,
  Layers,
  Workflow,
  Globe,
} from 'lucide-react';

const ICON_MAP = {
  cloud: Cloud,
  server: Server,
  shield: ShieldCheck,
  code: Code2,
  database: Database,
  cpu: Cpu,
  network: Network,
  layers: Layers,
  workflow: Workflow,
  globe: Globe,
};

export default function IconResolver({ name = 'cloud', size = 22 }) {
  const key = String(name || 'cloud').toLowerCase();
  const Icon = ICON_MAP[key] || Cloud;
  return <Icon size={size} />;
}
