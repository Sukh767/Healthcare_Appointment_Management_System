import React, { useState, useEffect, useMemo, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Search, User, ChevronUp, ChevronDown, Filter, X } from 'lucide-react';
import { useAuth } from '../../../../Context/AuthContext';
import type { PatientForDoctor } from '../../../../api/types';
import { getAssociatedPatients, searchPatients } from '../../../../api/doctorService';
import './My_patients.css';

// Props to handle navigation to the detail view
interface MyPatientsListProps {
  onPatientSelect: (patientId: number) => void;
}

const MyPatientsList: React.FC<MyPatientsListProps> = ({ onPatientSelect }) => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<PatientForDoctor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: keyof PatientForDoctor; direction: 'ascending' | 'descending' } | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch all patients on initial load
  useEffect(() => {
    const fetchPatients = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const data = await getAssociatedPatients();
        setPatients(data);
      } catch (error) {
        toast.error("Failed to fetch patient list.");
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, [user]);

  // Backend search function
  const performSearch = useCallback(async () => {
    if (!user) return;
    
    setSearching(true);
    try {
      const data = await searchPatients(
        searchTerm || undefined,
        searchEmail || undefined
      );
      setPatients(data);
    } catch (error) {
      toast.error("Failed to search patients.");
      // Fallback to client-side filtering if search fails
      console.error('Search failed:', error);
    } finally {
      setSearching(false);
    }
  }, [user, searchTerm, searchEmail]);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm || searchEmail) {
        performSearch();
      } else {
        // If no search terms, reload all patients
        if (user && patients.length === 0) {
          const fetchAllPatients = async () => {
            try {
              const data = await getAssociatedPatients();
              setPatients(data);
            } catch (error) {
              toast.error("Failed to fetch patient list.");
            }
          };
          fetchAllPatients();
        }
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchTerm, searchEmail, performSearch, user, patients.length]);

  // Client-side sorting only (since we're doing backend search)
  const sortedPatients = useMemo(() => {
    if (!sortConfig) return patients;

    return [...patients].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });
  }, [patients, sortConfig]);

  const requestSort = (key: keyof PatientForDoctor) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig?.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof PatientForDoctor) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? <ChevronUp size={16} /> : <ChevronDown size={16} />;
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSearchEmail('');
    setShowFilters(false);
  };

  const hasActiveFilters = searchTerm || searchEmail;

  if (loading) {
    return <div className="patient-list-container">Loading patients...</div>;
  }

  return (
    <div className="patient-list-container">
      <div className="list-header">
        <h2>My Patients</h2>
        <div className="search-controls">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search by patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button 
            className={`filter-btn ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            Filters
            {hasActiveFilters && <span className="filter-indicator"></span>}
          </button>

          {hasActiveFilters && (
            <button className="clear-filters-btn" onClick={clearFilters}>
              <X size={16} />
              Clear
            </button>
          )}
        </div>
      </div>

      {showFilters && (
        <div className="filter-panel">
          <div className="filter-group">
            <label>Email</label>
            <input
              type="text"
              placeholder="Filter by email..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="search-status">
        {searching && <div className="searching-indicator">Searching...</div>}
        {hasActiveFilters && !searching && (
          <div className="search-results-info">
            Found {sortedPatients.length} patients matching your search
          </div>
        )}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th onClick={() => requestSort('name')}>
                Patient Name {getSortIcon('name')}
              </th>
              <th onClick={() => requestSort('age')}>
                Age {getSortIcon('age')}
              </th>
              <th onClick={() => requestSort('gender')}>
                Gender {getSortIcon('gender')}
              </th>
              {searchEmail && <th>Email</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedPatients.length === 0 ? (
              <tr>
                <td colSpan={searchEmail ? 5 : 4} className="no-data">
                  {hasActiveFilters ? 'No patients found matching your search criteria.' : 'No patients found.'}
                </td>
              </tr>
            ) : (
              sortedPatients.map(patient => (
                <tr key={patient.patientId}>
                  <td>
                    <User size={16} /> 
                    {patient.name}
                  </td>
                  <td>{patient.age}</td>
                  <td>{patient.gender}</td>
                  {searchEmail && <td>{patient.email || 'N/A'}</td>}
                  <td>
                    <button
                      className="view-history-btn"
                      onClick={() => onPatientSelect(patient.patientId)}
                    >
                      View History
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyPatientsList;