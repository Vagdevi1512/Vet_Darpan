import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { InputField } from '../../components/ui/InputField';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { PrimaryButton } from '../../components/ui/Button';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { cropsApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { INDIAN_STATES, SEASONS, getErrorMessage } from '../../utils/constants';

export default function CropRecommendationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialGap = location.state?.gap;

  const [state, setState] = useState(user?.state || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [season, setSeason] = useState('');
  const [gap, setGap] = useState(
    initialGap || { protein_g: '', energy_mj: '', calcium_g: '', phosphorus_g: '' }
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!state || !season) {
      setError('Please select both state and season.');
      return;
    }
    setLoading(true);
    try {
      const numericGap = Object.fromEntries(Object.entries(gap).map(([k, v]) => [k, Number(v) || 0]));
      const { data } = await cropsApi.recommend({ state, district: district || undefined, season, gap: numericGap });
      navigate('/crops/result', { state: { recommended_crops: data.recommended_crops, state, district, season, gap: numericGap } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-title-row">
        <h1>Crop Recommendation</h1>
        <p className="muted">Greedy Set-Cover suggests the minimal set of seasonal crops to close your herd's nutritional gaps.</p>
      </div>

      {initialGap && <NotificationBanner type="info">Pre-filled from your most recent feed plan's nutritional gap.</NotificationBanner>}
      {error && (
        <NotificationBanner type="error" dismissible>
          {error}
        </NotificationBanner>
      )}

      <Card style={{ maxWidth: 560 }}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="row-2col">
            <SelectDropdown label="State" options={INDIAN_STATES} value={state} onChange={setState} />
            <InputField label="District (optional)" value={district} onChange={(e) => setDistrict(e.target.value)} />
          </div>
          <SelectDropdown label="Target season" options={SEASONS} searchable={false} value={season} onChange={setSeason} />

          <h4 style={{ marginTop: 16 }}>Nutritional Gap to Address</h4>
          <div className="row-2col">
            <InputField label="Protein gap (g)" type="number" value={gap.protein_g} onChange={(e) => setGap((g) => ({ ...g, protein_g: e.target.value }))} />
            <InputField label="Energy gap (MJ)" type="number" value={gap.energy_mj} onChange={(e) => setGap((g) => ({ ...g, energy_mj: e.target.value }))} />
          </div>
          <div className="row-2col">
            <InputField
              label="Calcium gap (g)"
              type="number"
              value={gap.calcium_g}
              onChange={(e) => setGap((g) => ({ ...g, calcium_g: e.target.value }))}
            />
            <InputField
              label="Phosphorus gap (g)"
              type="number"
              value={gap.phosphorus_g}
              onChange={(e) => setGap((g) => ({ ...g, phosphorus_g: e.target.value }))}
            />
          </div>

          <PrimaryButton type="submit" loading={loading}>
            Get Recommendations
          </PrimaryButton>
        </form>
      </Card>
    </div>
  );
}
