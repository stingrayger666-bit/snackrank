import StoreMapLoader from './StoreMapLoader';

export default function MapPage() {
  return (
    <div className="page-stack">
      <h1 className="page-title">超商地圖</h1>

      <div className="card" style={{ padding: '1.5rem' }}>
        <StoreMapLoader />
      </div>
    </div>
  );
}