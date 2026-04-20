import { useNavigate } from 'react-router-dom'

export default function AuthGate({ message, onClose }) {
    const navigate = useNavigate()

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15, 15, 15, 0.75)',
                backdropFilter: 'blur(2px)',
                WebkitBackdropFilter: 'blur(2px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
                padding: '1rem',
            }}
            onClick={onClose}
        >
            <div
                style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '20px',
                    padding: '2rem',
                    maxWidth: '360px',
                    width: '100%',
                    border: '0.5px solid #e5e3de',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                }}
                onClick={e => e.stopPropagation()}
            >
                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔒</div>
                    <p style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '16px',
                        fontWeight: 500,
                        color: '#2a2722',
                        marginBottom: '8px',
                    }}>
                        Sign in required
                    </p>
                    <p style={{
                        fontSize: '13px',
                        color: '#6e655a',
                        lineHeight: 1.6,
                    }}>
                        {message || 'Create a free account to track your progress, commit to fixes, and earn rewards.'}
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button
                        onClick={() => navigate('/auth')}
                        style={{
                            background: '#1e7021',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '12px',
                            padding: '11px',
                            fontSize: '14px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            width: '100%',
                        }}
                    >
                        Sign in or register
                    </button>
                    <button
                        onClick={onClose}
                        style={{
                            background: '#ffffff',
                            color: '#6e655a',
                            border: '0.5px solid #c4bfb0',
                            borderRadius: '12px',
                            padding: '10px',
                            fontSize: '14px',
                            cursor: 'pointer',
                            width: '100%',
                        }}
                    >
                        Maybe later
                    </button>
                </div>

            </div>
        </div>
    )
}