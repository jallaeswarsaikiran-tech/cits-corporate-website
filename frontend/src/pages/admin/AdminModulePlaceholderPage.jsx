import Card, { CardBody } from '../../components/common/Card.jsx';

export default function AdminModulePlaceholderPage({ title, phase, description }) {
  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem' }}>{title}</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>{description}</p>
        </div>
      </div>
      <Card hover={false}>
        <CardBody>
          <p className="text-secondary">
            This module is scheduled for <strong>{phase}</strong> and will connect directly to its MySQL endpoints and workflow actions.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
