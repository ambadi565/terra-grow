import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  Droplets,
  Clock,
  Sun,
  Home as HomeIcon,
  PlaneTakeoff,
  PawPrint,
  Edit3,
  RotateCcw,
  Save,
  X,
  Compass,
  Maximize,
  AlertCircle
} from 'lucide-react';

export default function Profile() {
  const { user, updateUser, resetUser } = useUser();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const startEditing = () => {
    setEditForm({
      name: user.name || '',
      city: user.city || '',
      country: user.country || '',
      wateringFrequency: user.wateringFrequency || '',
      wateringExperience: user.wateringExperience || '',
      dailyTime: user.dailyTime || 15,
      preferredTime: user.preferredTime || 'morning',
      roomType: user.roomType || '',
      spaceSize: user.spaceSize || 'medium',
      sunlightHours: user.sunlightHours || 4,
      windowDirection: user.windowDirection || '',
      travelFrequency: user.travelFrequency || 'rarely',
      hasPets: user.hasPets || false,
      hasAllergies: user.hasAllergies || false,
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updateUser(editForm);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset your account? This will clear all your preferences and data.')) {
      resetUser();
      navigate('/onboarding');
    }
  };

  const cardStyle = {
    background: 'var(--glass-bg)',
    backdropFilter: 'var(--glass-blur)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)',
  };

  const labelStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    color: 'var(--text-muted)',
    fontSize: '0.875rem',
    marginBottom: 'var(--space-xs)',
  };

  const valueStyle = {
    fontSize: '1.1rem',
    fontWeight: 600,
    textTransform: 'capitalize',
  };

  return (
    <div className="profile-page animate-fade-in" style={{ width: '100%' }}>
      {/* Header Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'auto 1fr auto',
        gap: 'var(--space-xl)',
        alignItems: 'center',
        marginBottom: 'var(--space-xl)',
        padding: 'var(--space-xl)',
        background: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-xl)',
      }}>
        {/* Avatar */}
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            fontWeight: 700,
            color: 'white',
          }}
        >
          {user.name ? user.name.charAt(0).toUpperCase() : 'G'}
        </div>

        {/* User Info */}
        <div>
          <h2 style={{ marginBottom: 'var(--space-xs)' }}>{user.name || 'Gardener'}</h2>
          <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <MapPin size={16} />
            {user.city ? `${user.city}${user.country ? `, ${user.country}` : ''}` : 'Indoor Gardener'}
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-sm)' }}>
            <span className="badge badge-primary">{user.wateringExperience || 'beginner'}</span>
            <span className="badge badge-info">{user.spaceSize || 'medium'} space</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
          {!isEditing ? (
            <button className="btn btn-primary" onClick={startEditing}>
              <Edit3 size={18} />
              Edit Profile
            </button>
          ) : (
            <>
              <button className="btn btn-secondary" onClick={handleCancel}>
                <X size={18} />
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={18} />
                Save
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Grid - All Preferences */}
      {!isEditing ? (
        /* View Mode - Display Grid */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-lg)',
          marginBottom: 'var(--space-xl)'
        }}>
          {/* Personal Info */}
          <div style={cardStyle}>
            <div style={labelStyle}><User size={16} /> Name</div>
            <div style={valueStyle}>{user.name || 'Not set'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><MapPin size={16} /> City</div>
            <div style={valueStyle}>{user.city || 'Not set'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><MapPin size={16} /> Country</div>
            <div style={valueStyle}>{user.country || 'Not set'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><Droplets size={16} /> Experience</div>
            <div style={valueStyle}>{user.wateringExperience || 'Not set'}</div>
          </div>

          {/* Watering & Time */}
          <div style={cardStyle}>
            <div style={labelStyle}><Droplets size={16} /> Watering Frequency</div>
            <div style={valueStyle}>{user.wateringFrequency || 'Not set'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><Clock size={16} /> Daily Time</div>
            <div style={valueStyle}>{user.dailyTime || 15} minutes</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><Clock size={16} /> Preferred Time</div>
            <div style={valueStyle}>{user.preferredTime || 'morning'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><HomeIcon size={16} /> Room Type</div>
            <div style={valueStyle}>{user.roomType || 'Not set'}</div>
          </div>

          {/* Space & Sunlight */}
          <div style={cardStyle}>
            <div style={labelStyle}><Maximize size={16} /> Space Size</div>
            <div style={valueStyle}>{user.spaceSize || 'medium'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><Sun size={16} /> Sunlight Hours</div>
            <div style={valueStyle}>{user.sunlightHours || 4} hours</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><Compass size={16} /> Window Direction</div>
            <div style={valueStyle}>{user.windowDirection || 'Not set'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><PlaneTakeoff size={16} /> Travel Frequency</div>
            <div style={valueStyle}>{user.travelFrequency || 'rarely'}</div>
          </div>

          {/* Lifestyle */}
          <div style={cardStyle}>
            <div style={labelStyle}><PawPrint size={16} /> Has Pets</div>
            <div style={valueStyle}>{user.hasPets ? 'Yes' : 'No'}</div>
          </div>
          <div style={cardStyle}>
            <div style={labelStyle}><AlertCircle size={16} /> Has Allergies</div>
            <div style={valueStyle}>{user.hasAllergies ? 'Yes' : 'No'}</div>
          </div>

          {/* Reset Account - spans remaining columns */}
          <div style={{
            ...cardStyle,
            gridColumn: 'span 2',
            background: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'rgba(239, 68, 68, 0.2)',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ ...labelStyle, color: '#f87171' }}><RotateCcw size={16} /> Reset Account</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>Clear all data and preferences</div>
            </div>
            <button
              className="btn"
              onClick={handleReset}
              style={{
                background: 'rgba(239, 68, 68, 0.2)',
                color: '#f87171',
                border: '1px solid rgba(239, 68, 68, 0.3)',
              }}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>
      ) : (
        /* Edit Mode - Full Grid of Inputs */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-lg)',
          marginBottom: 'var(--space-xl)'
        }}>
          {/* Personal Info */}
          <div style={cardStyle}>
            <label style={labelStyle}><User size={16} /> Name</label>
            <input
              type="text"
              className="form-input"
              value={editForm.name}
              onChange={e => handleInputChange('name', e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><MapPin size={16} /> City</label>
            <input
              type="text"
              className="form-input"
              value={editForm.city}
              onChange={e => handleInputChange('city', e.target.value)}
              placeholder="Your city"
            />
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><MapPin size={16} /> Country</label>
            <input
              type="text"
              className="form-input"
              value={editForm.country}
              onChange={e => handleInputChange('country', e.target.value)}
              placeholder="Your country"
            />
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><Droplets size={16} /> Experience</label>
            <select
              className="form-input"
              value={editForm.wateringExperience}
              onChange={e => handleInputChange('wateringExperience', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          {/* Watering & Time */}
          <div style={cardStyle}>
            <label style={labelStyle}><Droplets size={16} /> Watering Frequency</label>
            <select
              className="form-input"
              value={editForm.wateringFrequency}
              onChange={e => handleInputChange('wateringFrequency', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="forgetful">Often Forget</option>
            </select>
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><Clock size={16} /> Daily Time (min)</label>
            <input
              type="number"
              className="form-input"
              value={editForm.dailyTime}
              onChange={e => handleInputChange('dailyTime', parseInt(e.target.value) || 0)}
              min="0"
              max="120"
            />
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><Clock size={16} /> Preferred Time</label>
            <select
              className="form-input"
              value={editForm.preferredTime}
              onChange={e => handleInputChange('preferredTime', e.target.value)}
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><HomeIcon size={16} /> Room Type</label>
            <select
              className="form-input"
              value={editForm.roomType}
              onChange={e => handleInputChange('roomType', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="living room">Living Room</option>
              <option value="bedroom">Bedroom</option>
              <option value="kitchen">Kitchen</option>
              <option value="bathroom">Bathroom</option>
              <option value="office">Office</option>
            </select>
          </div>

          {/* Space & Sunlight */}
          <div style={cardStyle}>
            <label style={labelStyle}><Maximize size={16} /> Space Size</label>
            <select
              className="form-input"
              value={editForm.spaceSize}
              onChange={e => handleInputChange('spaceSize', e.target.value)}
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><Sun size={16} /> Sunlight Hours</label>
            <input
              type="number"
              className="form-input"
              value={editForm.sunlightHours}
              onChange={e => handleInputChange('sunlightHours', parseInt(e.target.value) || 0)}
              min="0"
              max="12"
            />
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><Compass size={16} /> Window Direction</label>
            <select
              className="form-input"
              value={editForm.windowDirection}
              onChange={e => handleInputChange('windowDirection', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="north">North</option>
              <option value="south">South</option>
              <option value="east">East</option>
              <option value="west">West</option>
            </select>
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><PlaneTakeoff size={16} /> Travel Frequency</label>
            <select
              className="form-input"
              value={editForm.travelFrequency}
              onChange={e => handleInputChange('travelFrequency', e.target.value)}
            >
              <option value="rarely">Rarely</option>
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>

          {/* Toggles */}
          <div style={cardStyle}>
            <label style={labelStyle}><PawPrint size={16} /> Has Pets</label>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              cursor: 'pointer',
              padding: 'var(--space-md)',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)'
            }}>
              <input
                type="checkbox"
                checked={editForm.hasPets}
                onChange={e => handleInputChange('hasPets', e.target.checked)}
                style={{ width: 20, height: 20, accentColor: 'var(--primary-500)' }}
              />
              <span style={valueStyle}>{editForm.hasPets ? 'Yes' : 'No'}</span>
            </label>
          </div>
          <div style={cardStyle}>
            <label style={labelStyle}><AlertCircle size={16} /> Has Allergies</label>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-md)',
              cursor: 'pointer',
              padding: 'var(--space-md)',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)'
            }}>
              <input
                type="checkbox"
                checked={editForm.hasAllergies}
                onChange={e => handleInputChange('hasAllergies', e.target.checked)}
                style={{ width: 20, height: 20, accentColor: 'var(--primary-500)' }}
              />
              <span style={valueStyle}>{editForm.hasAllergies ? 'Yes' : 'No'}</span>
            </label>
          </div>

          {/* Reset Account */}
          <div style={{
            ...cardStyle,
            gridColumn: 'span 2',
            background: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'rgba(239, 68, 68, 0.2)',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ ...labelStyle, color: '#f87171' }}><RotateCcw size={16} /> Reset Account</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>Clear all data and preferences</div>
            </div>
            <button
              className="btn"
              onClick={handleReset}
              style={{
                background: 'rgba(239, 68, 68, 0.2)',
                color: '#f87171',
                border: '1px solid rgba(239, 68, 68, 0.3)',
              }}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>
      )}

      {/* Responsive Grid Styles */}
      <style>{`
        @media (max-width: 1200px) {
          .profile-page > div:nth-child(2) {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }
        @media (max-width: 900px) {
          .profile-page > div:nth-child(2) {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .profile-page > div:first-child {
            grid-template-columns: 1fr !important;
            text-align: center;
          }
          .profile-page > div:first-child > div:first-child {
            margin: 0 auto;
          }
          .profile-page > div:first-child > div:last-child {
            justify-content: center;
          }
        }
        @media (max-width: 600px) {
          .profile-page > div:nth-child(2) {
            grid-template-columns: 1fr !important;
          }
          .profile-page > div:nth-child(2) > div {
            grid-column: span 1 !important;
          }
        }
      `}</style>
    </div>
  );
}
