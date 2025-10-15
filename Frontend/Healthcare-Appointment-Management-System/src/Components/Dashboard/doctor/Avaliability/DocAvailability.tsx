import React, { useState, useEffect, useCallback } from "react";
import { Calendar, Clock, Plus, X, ToggleLeft, ToggleRight, ChevronDown, ChevronUp, Trash2, RefreshCcw, Grid, List } from "lucide-react";
import { useAuth } from "../../../../Context/AuthContext";
import toast from "react-hot-toast";
import type { DoctorAvailability, GenerateSchedulePayload, MarkBreakPayload, UpdateSlotStatusPayload } from "../../../../api/types";
import "./DoctorAvaliability.css";
import { 
  generateDoctorSchedule,
  getAllDoctorAvailability,
  markDoctorBreak,
  getDoctorAvailabilityForDate,
  updateSlotStatus,
  clearDoctorAvailabilityForDate
} from "../../../../api/doctorService";

const DocAvailability: React.FC = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [availability, setAvailability] = useState<DoctorAvailability[]>([]);
  const [allAvailability, setAllAvailability] = useState<DoctorAvailability[]>([]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("12:00");
  const [breakStartTime, setBreakStartTime] = useState("13:00");
  const [breakEndTime, setBreakEndTime] = useState("14:00");
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'date' | 'all'>('date');
  const [slotViewMode, setSlotViewMode] = useState<'grid' | 'compact'>('compact');
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  // Group availability by date
  const groupedAvailability = allAvailability.reduce((acc, slot) => {
    const date = slot.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(slot);
    return acc;
  }, {} as Record<string, DoctorAvailability[]>);

  // Sort dates in descending order
  const sortedDates = Object.keys(groupedAvailability).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  // --- API Data Fetching ---
  const fetchAvailability = useCallback(async (date: string) => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await getDoctorAvailabilityForDate(date);
      setAvailability(data);
    } catch (error) {
      toast.error("Failed to fetch availability for selected date.");
      console.error(error);
      setAvailability([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const fetchAllAvailability = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await getAllDoctorAvailability();
      setAllAvailability(data);
    } catch (error) {
      toast.error("Failed to fetch all availability.");
      console.error(error);
      setAllAvailability([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (viewMode === 'date') {
      fetchAvailability(selectedDate);
    } else {
      fetchAllAvailability();
    }
  }, [selectedDate, viewMode, fetchAvailability, fetchAllAvailability]);

  // --- API Handlers ---
  const handleGenerateSchedule = async () => {
    if (!startTime || !endTime) {
      toast.error("Please select start and end times.");
      return;
    }

    const payload: GenerateSchedulePayload = {
      date: selectedDate,
      startTime: startTime,
      endTime: endTime
    };

    try {
      await generateDoctorSchedule(payload);
      toast.success("Schedule generated successfully!");
      fetchAvailability(selectedDate);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to generate schedule.");
      console.error(error);
    }
  };

  const handleMarkBreak = async () => {
    if (!breakStartTime || !breakEndTime) {
      toast.error("Please select break start and end times.");
      return;
    }

    const payload: MarkBreakPayload = {
      date: selectedDate,
      startTime: breakStartTime,
      endTime: breakEndTime
    };

    try {
      await markDoctorBreak(payload);
      toast.success("Break time marked successfully!");
      fetchAvailability(selectedDate);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to mark break time.");
      console.error(error);
    }
  };

  const handleToggleSlotStatus = async (slot: DoctorAvailability) => {
    const newStatus = slot.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    const payload: UpdateSlotStatusPayload = {
      status: newStatus
    };

    try {
      await updateSlotStatus(slot.availabilityId, payload);
      toast.success(`Slot marked as ${newStatus.toLowerCase()}`);
      
      // Update local state
      if (viewMode === 'date') {
        setAvailability(prev => 
          prev.map(s => 
            s.availabilityId === slot.availabilityId 
              ? { ...s, status: newStatus }
              : s
          )
        );
      } else {
        setAllAvailability(prev => 
          prev.map(s => 
            s.availabilityId === slot.availabilityId 
              ? { ...s, status: newStatus }
              : s
          )
        );
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update slot status.");
      console.error(error);
    }
  };

  const handleClearDaySchedule = async () => {
    if (!window.confirm(`Are you sure you want to clear all slots for ${formatDate(selectedDate)}?`)) {
      return;
    }

    try {
      const response = await clearDoctorAvailabilityForDate(selectedDate);
      console.log("Clear day response:", response);
      toast.success("Day schedule cleared successfully!");
      setAvailability([]);
    } catch (error: any) {
      if(error.status === 500){
        toast.promise(
          new Promise((resolve) => setTimeout(resolve, 3000)),
          {
            loading: 'Checking Booked Appointments...',
            success: 'Some slots are booked. Please cancel those appointments first.',
          }
        );
        return;
      }
      toast.error(error.response?.message || "Failed to clear day schedule.");
      console.error(error);
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    };
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, options);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'var(--hc-green)';
      case 'BOOKED': return 'var(--hc-orange)';
      case 'UNAVAILABLE': return 'var(--hc-gray-text)';
      default: return 'var(--hc-gray-text)';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'Available';
      case 'BOOKED': return 'Booked';
      case 'UNAVAILABLE': return 'Unavailable';
      default: return status;
    }
  };

  const toggleDateExpansion = (date: string) => {
    const newExpandedDates = new Set(expandedDates);
    if (newExpandedDates.has(date)) {
      newExpandedDates.delete(date);
    } else {
      newExpandedDates.add(date);
    }
    setExpandedDates(newExpandedDates);
  };

  const canToggleSlot = (slot: DoctorAvailability) => {
    return slot.status === 'AVAILABLE' || slot.status === 'UNAVAILABLE';
  };

  // Group slots by time periods for compact view
  const groupSlotsByPeriod = (slots: DoctorAvailability[]) => {
    const periods = {
      morning: slots.filter(slot => {
        const hour = parseInt(slot.timeSlot.split(':')[0]);
        return hour >= 6 && hour < 12;
      }),
      afternoon: slots.filter(slot => {
        const hour = parseInt(slot.timeSlot.split(':')[0]);
        return hour >= 12 && hour < 17;
      }),
      evening: slots.filter(slot => {
        const hour = parseInt(slot.timeSlot.split(':')[0]);
        return hour >= 17 && hour < 22;
      })
    };
    return periods;
  };

  const dailyPeriods = groupSlotsByPeriod(availability);

  return (
    <div className="doctor-availability-container">
      <div className="availability-header">
        <div className="header-main">
          <h2 className="availability-title">
            <Calendar size={20} /> My Availability
          </h2>
          <button className="refresh-btn" onClick={fetchAllAvailability} title="Refresh Availability">
            <RefreshCcw size={16} />
          </button>
        </div>
        
        <div className="view-controls">
          <div className="view-toggle">
            <button 
              className={`toggle-btn ${viewMode === 'date' ? 'active' : ''}`}
              onClick={() => setViewMode('date')}
            >
              Daily
            </button>
            <button 
              className={`toggle-btn ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => setViewMode('all')}
            >
              All
            </button>
          </div>
          
          {viewMode === 'date' && (
            <div className="slot-view-toggle">
              <button 
                className={`view-mode-btn ${slotViewMode === 'compact' ? 'active' : ''}`}
                onClick={() => setSlotViewMode('compact')}
                title="Compact View"
              >
                <Grid size={16} />
              </button>
              <button 
                className={`view-mode-btn ${slotViewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setSlotViewMode('grid')}
                title="Grid View"
              >
                <List size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {viewMode === 'date' ? (
        <>
          <div className="availability-controls">
            <div className="control-group">
              <label className="control-label">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="control-input"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            
            <div className="control-group">
              <label className="control-label">Schedule</label>
              <div className="time-controls">
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="time-control"
                />
                <span className="time-separator">to</span>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="time-control"
                />
                
              </div>
              <button 
                  onClick={handleGenerateSchedule}
                  className="generate-btn"
                  disabled={!startTime || !endTime}
                >
                  Generate
                </button>
            </div>
            
            <div className="control-group">
              <label className="control-label">Break</label>
              <div className="time-controls">
                <input
                  type="time"
                  value={breakStartTime}
                  onChange={(e) => setBreakStartTime(e.target.value)}
                  className="time-control"
                />
                <span className="time-separator">to</span>
                <input
                  type="time"
                  value={breakEndTime}
                  onChange={(e) => setBreakEndTime(e.target.value)}
                  className="time-control"
                />
                <button 
                  onClick={handleMarkBreak}
                  className="break-btn"
                  disabled={!breakStartTime || !breakEndTime}
                >
                  Set Break
                </button>
              </div>
            </div>
          </div>

          <div className="availability-content">
            <div className="day-header">
              <h3 className="day-date">{formatDate(selectedDate)}</h3>
              {availability.length > 0 && (
                <button 
                  onClick={handleClearDaySchedule}
                  className="clear-day-btn"
                  title="Clear all slots for this day"
                >
                  <Trash2 size={14} /> Clear
                </button>
              )}
            </div>
            
            <div className="slots-container">
              {loading ? (
                <div className="loading-state">Loading slots...</div>
              ) : availability.length > 0 ? (
                slotViewMode === 'compact' ? (
                  // Compact View - Grouped by time periods
                  <div className="compact-slots">
                    {Object.entries(dailyPeriods).map(([period, slots]) => 
                      slots.length > 0 && (
                        <div key={period} className="time-period">
                          <h4 className="period-title">
                            {period.charAt(0).toUpperCase() + period.slice(1)}
                            <span className="slot-count">({slots.length})</span>
                          </h4>
                          <div className="period-slots">
                            {slots.map((slot) => (
                              <div 
                                key={slot.availabilityId} 
                                className={`compact-slot status-${slot.status.toLowerCase()}`}
                                title={`${slot.timeSlot} - ${getStatusText(slot.status)}`}
                              >
                                <span className="slot-time">{slot.timeSlot}</span>
                                {canToggleSlot(slot) && (
                                  <button
                                    onClick={() => handleToggleSlotStatus(slot)}
                                    className="slot-toggle"
                                  >
                                    {slot.status === 'AVAILABLE' ? 
                                      <ToggleRight size={12} color="var(--hc-green)" /> : 
                                      <ToggleLeft size={12} color="var(--hc-gray-text)" />
                                    }
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  // Grid View
                  <div className="grid-slots">
                    {availability.map((slot) => (
                      <div 
                        key={slot.availabilityId} 
                        className={`grid-slot status-${slot.status.toLowerCase()}`}
                      >
                        <Clock size={12} />
                        <span className="slot-time">{slot.timeSlot}</span>
                        <span 
                          className="status-indicator"
                          style={{ backgroundColor: getStatusColor(slot.status) }}
                        />
                        {canToggleSlot(slot) && (
                          <button
                            onClick={() => handleToggleSlotStatus(slot)}
                            className="slot-toggle"
                            title={slot.status === 'AVAILABLE' ? 'Mark as Unavailable' : 'Mark as Available'}
                          >
                            {slot.status === 'AVAILABLE' ? 
                              <ToggleRight size={12} color="var(--hc-green)" /> : 
                              <ToggleLeft size={12} color="var(--hc-gray-text)" />
                            }
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="empty-state">
                  <Clock size={24} />
                  <p>No time slots scheduled</p>
                  <span>Generate a schedule to get started</span>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        // All Availability View
        <div className="all-availability-view">
          <h3 className="section-title">All Scheduled Availability</h3>
          
          {loading ? (
            <div className="loading-state">Loading all availability...</div>
          ) : sortedDates.length > 0 ? (
            <div className="availability-list">
              {sortedDates.map(date => (
                <div key={date} className="availability-day-card">
                  <div 
                    className="day-header-compact"
                    onClick={() => toggleDateExpansion(date)}
                  >
                    <div className="day-info">
                      <h4 className="day-date-compact">{formatDate(date)}</h4>
                      <span className="total-slots">{groupedAvailability[date].length} slots</span>
                    </div>
                    <button className="expand-btn">
                      {expandedDates.has(date) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                  
                  {expandedDates.has(date) && (
                    <div className="day-slots-compact">
                      {groupedAvailability[date].map((slot) => (
                        <div 
                          key={slot.availabilityId} 
                          className={`compact-slot status-${slot.status.toLowerCase()}`}
                          title={`${slot.timeSlot} - ${getStatusText(slot.status)}`}
                        >
                          <span className="slot-time">{slot.timeSlot}</span>
                          {canToggleSlot(slot) && (
                            <button
                              onClick={() => handleToggleSlotStatus(slot)}
                              className="slot-toggle"
                            >
                              {slot.status === 'AVAILABLE' ? 
                                <ToggleRight size={12} color="var(--hc-green)" /> : 
                                <ToggleLeft size={12} color="var(--hc-gray-text)" />
                              }
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Calendar size={24} />
              <p>No availability scheduled yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DocAvailability;