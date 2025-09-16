function StoreSelectionModal({ stores, onSelect }) {
    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                background: 'white', padding: 20, borderRadius: 8, minWidth: 300
            }}>
                <h2>Select a Store</h2>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {stores.map(store => (
                        <li key={store.id} style={{ marginBottom: 10 }}>
                            <button onClick={() => onSelect(store.id, store.name)} style={{ padding: '8px 16px', cursor: 'pointer' }}>
                                {store.name}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default StoreSelectionModal;
