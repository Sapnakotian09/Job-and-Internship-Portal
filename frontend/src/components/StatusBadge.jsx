import React from 'react';
import { STATUS_STYLE_MAP } from '../config/constants';
import { Clock, Eye, CheckCircle2, XCircle, Award } from 'lucide-react';

const getStatusIcon = (status) => {
  switch (status) {
    case 'Pending':
      return <Clock size={12} />;
    case 'Under Review':
      return <Eye size={12} />;
    case 'Shortlisted':
      return <Award size={12} />;
    case 'Selected':
      return <CheckCircle2 size={12} />;
    case 'Rejected':
      return <XCircle size={12} />;
    default:
      return <Clock size={12} />;
  }
};

export const StatusBadge = ({ status }) => {
  const config = STATUS_STYLE_MAP[status] || {
    bg: '#f1f5f9',
    color: '#475569',
    border: '#cbd5e1',
    label: status
  };

  return (
    <span
      className="badge"
      style={{
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35rem',
        padding: '0.3rem 0.65rem',
        borderRadius: '9999px',
        fontWeight: 600,
        fontSize: '0.78rem'
      }}
    >
      {getStatusIcon(status)}
      <span>{config.label}</span>
    </span>
  );
};
