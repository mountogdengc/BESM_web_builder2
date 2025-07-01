import React from 'react';

interface CPDisplayProps {
  available: number;
  total: number;
}

export const CPDisplay: React.FC<CPDisplayProps> = ({ available, total }) => {
  // Ensure we have valid numbers
  const safeAvailable = Number(available) || 0;
  const safeTotal = Number(total) || 0;
  
  const spent = Math.max(0, safeTotal - safeAvailable);
  const percentSpent = safeTotal > 0 ? Math.round((spent / safeTotal) * 100) : 0;

  const styles = {
    cpDisplay: {
      backgroundColor: '#f8f9fa',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
    },
    cpStats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '8px',
      marginBottom: '16px'
    },
    cpStat: {
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      padding: '8px',
      backgroundColor: '#fff',
      borderRadius: '4px',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
    },
    cpLabel: {
      fontSize: '0.875rem',
      color: '#6c757d'
    },
    cpValue: {
      fontSize: '1.25rem',
      fontWeight: 'bold',
      color: '#343a40'
    },
    cpProgressContainer: {
      marginTop: '8px'
    },
    cpProgressBar: {
      height: '12px',
      backgroundColor: '#e9ecef',
      borderRadius: '6px',
      overflow: 'hidden'
    },
    cpProgressFill: {
      height: '100%',
      backgroundColor: '#007bff',
      transition: 'width 0.3s ease',
      width: `${percentSpent}%`
    },
    cpProgressText: {
      fontSize: '0.75rem',
      color: '#6c757d',
      textAlign: 'right' as const,
      marginTop: '4px'
    }
  };

  return (
    <div style={styles.cpDisplay}>
      <h3 className="text-xl font-bold mb-2">Character Points</h3>
      
      <div style={styles.cpStats}>
        <div style={styles.cpStat}>
          <span style={styles.cpLabel}>Total CP:</span>
          <span style={styles.cpValue}>{safeTotal}</span>
        </div>
        <div style={styles.cpStat}>
          <span style={styles.cpLabel}>Spent CP:</span>
          <span style={styles.cpValue}>{spent}</span>
        </div>
        <div style={styles.cpStat}>
          <span style={styles.cpLabel}>Available CP:</span>
          <span style={styles.cpValue}>{safeAvailable}</span>
        </div>
      </div>
      
      <div style={styles.cpProgressContainer}>
        <div style={styles.cpProgressBar}>
          <div style={styles.cpProgressFill}></div>
        </div>
        <div style={styles.cpProgressText}>
          {percentSpent}% Used
        </div>
      </div>
    </div>
  );
};
