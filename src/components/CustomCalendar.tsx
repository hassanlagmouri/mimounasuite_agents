// src/components/CustomCalendar.tsx
import React, { useRef, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { DateSelectArg, EventClickArg, DatesSetArg, ViewMountArg } from '@fullcalendar/core';
import { Box, useTheme, Backdrop, CircularProgress, Typography, Fade } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

interface CustomCalendarProps {
  onDateSelect: (selectInfo: DateSelectArg) => void;
  onEventClick: (clickInfo: EventClickArg) => void;
  onDatesSet: (datesSetArg: DatesSetArg) => void;
  onViewMount: (viewMountArg: ViewMountArg) => void;
  events: any[];
  loading?: boolean;
}

const CustomCalendar: React.FC<CustomCalendarProps> = ({
  onDateSelect,
  onEventClick,
  onDatesSet,
  onViewMount,
  events,
  loading = false,
}) => {
  const theme = useTheme();
  const calendarRef = useRef<FullCalendar>(null);
  const { user } = useAuth();
  const isAdmin = user?.role === 'administrator';

  // Update the handleDateSelect function in CustomCalendar.tsx:
  const handleDateSelect = (selectInfo: DateSelectArg) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Prevent past date selection
    if (selectInfo.start < today) {
      selectInfo.view.calendar.unselect();
      return;
    }
    
    // Check if there are any events on this date
    const eventsOnDate = events.filter(event => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      const selectStart = new Date(selectInfo.start);
      
      // Set time to start of day for accurate comparison
      eventStart.setHours(0, 0, 0, 0);
      eventEnd.setHours(0, 0, 0, 0);
      selectStart.setHours(0, 0, 0, 0);
      
      // Check if the selected date falls within the event range
      return selectStart >= eventStart && selectStart < eventEnd;
    });
    
    // If there are events on this date
    if (eventsOnDate.length > 0) {
      // Admin can access all events, agents can only access owned events
      if (isAdmin) {
        // Admin: Show details for the first event (any event)
        const firstEvent = eventsOnDate[0];
        
        // Create a simplified event click object
        const eventClickData = {
          event: {
            id: firstEvent.id,
            title: firstEvent.title,
            start: firstEvent.start,
            end: firstEvent.end,
            backgroundColor: firstEvent.backgroundColor,
            borderColor: firstEvent.borderColor,
            textColor: firstEvent.textColor,
            is_owned: true
          },
          jsEvent: selectInfo.jsEvent,
          view: selectInfo.view,
          el: selectInfo.jsEvent?.target as HTMLElement || document.createElement('div')
        };
        
        // Call the event click handler with double type casting to avoid TypeScript error
        onEventClick(eventClickData as unknown as EventClickArg);
        return;
      } else {
        // Agent: Only access owned events
        const ownedEvents = eventsOnDate.filter(event => event.is_owned);
        
        if (ownedEvents.length > 0) {
          // If there are owned events, show details for the first one
          const firstOwnedEvent = ownedEvents[0];
          
          // Create a simplified event click object
          const eventClickData = {
            event: {
              id: firstOwnedEvent.id,
              title: firstOwnedEvent.title,
              start: firstOwnedEvent.start,
              end: firstOwnedEvent.end,
              backgroundColor: firstOwnedEvent.backgroundColor,
              borderColor: firstOwnedEvent.borderColor,
              textColor: firstOwnedEvent.textColor,
              is_owned: firstOwnedEvent.is_owned
            },
            jsEvent: selectInfo.jsEvent,
            view: selectInfo.view,
            el: selectInfo.jsEvent?.target as HTMLElement || document.createElement('div')
          };
          
          // Call the event click handler with double type casting to avoid TypeScript error
          onEventClick(eventClickData as unknown as EventClickArg);
          return;
        } else {
          // If there are only non-owned events, prevent selection
          selectInfo.view.calendar.unselect();
          return;
        }
      }
    }
    
    // If no events on this date, proceed with normal date selection
    onDateSelect(selectInfo);
  };

  // Add a proper event click handler:
  const handleEventClick = (clickInfo: EventClickArg) => {
    // Prevent the default behavior
    clickInfo.jsEvent.preventDefault();
    clickInfo.jsEvent.stopPropagation();
    
    // Call the parent's event click handler
    onEventClick(clickInfo);
  };

  // Add effect to style days with events
  useEffect(() => {
    const styleDaysWithEvents = () => {
      const calendarEl = document.querySelector('.fc');
      if (!calendarEl) return;

      // Get all day cells
      const dayCells = calendarEl.querySelectorAll('.fc-daygrid-day');
      
      dayCells.forEach((dayCell: Element) => {
        const dayElement = dayCell as HTMLElement;
        const dayDate = dayElement.getAttribute('data-date');
        if (!dayDate) return;

        // Find events on this day
        const dayEvents = events.filter(event => {
          const eventStart = new Date(event.start);
          const eventEnd = new Date(event.end);
          const day = new Date(dayDate);
          
          return eventStart <= day && day < eventEnd;
        });

        // If there are events, apply background color
        if (dayEvents.length > 0) {
          // Admin can see all events, agents only see owned events
          if (isAdmin) {
            // Admin: Show all events, no restrictions
            const eventColor = dayEvents[0].backgroundColor || dayEvents[0].borderColor || theme.palette.primary.main;
            
            // Convert hex to rgba with low opacity
            const rgbaColor = eventColor.includes('rgb') 
              ? eventColor.replace('rgb', 'rgba').replace(')', ', 0.20)')
              : `${eventColor}30`; // Add 25 for 15% opacity in hex
            
            dayElement.style.backgroundColor = rgbaColor;
            dayElement.classList.remove('fc-day-disabled');
          } else {
            // Agent: Check if there are non-owned events
            const hasNonOwnedEvents = dayEvents.some(event => !event.is_owned);
            
            // Use the color of the first event (or you could blend colors)
            const eventColor = dayEvents[0].backgroundColor || dayEvents[0].borderColor || theme.palette.primary.main;
            
            // Convert hex to rgba with low opacity
            const rgbaColor = eventColor.includes('rgb') 
              ? eventColor.replace('rgb', 'rgba').replace(')', ', 0.20)')
              : `${eventColor}30`; // Add 25 for 15% opacity in hex
            
            dayElement.style.backgroundColor = rgbaColor;
            
            // Add disabled class if there are non-owned events
            if (hasNonOwnedEvents) {
              dayElement.classList.add('fc-day-disabled');
            } else {
              dayElement.classList.remove('fc-day-disabled');
            }
          }
        } else {
          // Remove background color if no events
          dayElement.style.backgroundColor = '';
          dayElement.classList.remove('fc-day-disabled');
        }
      });
    };

    // Style days after calendar renders
    const timer = setTimeout(styleDaysWithEvents, 100);
    
    return () => clearTimeout(timer);
  }, [events, theme.palette.primary.main, isAdmin]);

  return (
    <Box
      sx={{
        position: 'relative',
        '& .fc': {
          borderRadius: 2,
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        },
        '& .fc-toolbar': {
          background: theme.palette.primary.main,
          color: 'white',
          padding: '16px',
          borderRadius: '12px 12px 0 0',
          marginBottom: 0,
        },
        '& .fc-toolbar-title': {
          color: 'white',
          fontWeight: 600,
          fontSize: '1.5rem',
        },
        '& .fc-button': {
          background: 'rgba(255, 255, 255, 0.2)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          color: 'white',
          borderRadius: '8px',
          fontWeight: 500,
          textTransform: 'none',
          padding: '8px 16px',
          transition: 'all 0.3s ease',
          '&:hover': {
            background: 'rgba(255, 255, 255, 0.3)',
            borderColor: 'rgba(255, 255, 255, 0.5)',
            transform: 'translateY(-1px)',
          },
        },
        '& .fc-daygrid-day': {
          border: `1px solid ${theme.palette.divider}`,
          transition: 'all 0.2s ease',
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
          },
          // Add disabled styling for days with non-owned events (only for agents)
          '&.fc-day-disabled': {
            cursor: 'not-allowed',
            opacity: 0.6,
            '&:hover': {
              backgroundColor: 'transparent',
            },
          },
        },
        '& .fc-daygrid-day-number': {
          color: theme.palette.text.primary,
          fontWeight: 500,
          padding: '8px',
        },
        '& .fc-day-today': {
          backgroundColor: `${theme.palette.primary.light}20`,
          '& .fc-daygrid-day-number': {
            color: theme.palette.primary.main,
            fontWeight: 700,
          },
        },
        '& .fc-event': {
          borderRadius: '6px',
          border: 'none',
          padding: '2px 6px',
          fontSize: '0.8rem',
          fontWeight: 500,
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.2s ease',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
          },
        },
        '& .fc-col-header-cell': {
          background: theme.palette.background.paper,
          color: theme.palette.text.primary,
          fontWeight: 600,
          padding: '12px 8px',
          border: `1px solid ${theme.palette.divider}`,
        },
        '& .fc-scrollgrid': {
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: '0 0 12px 12px',
        },
      }}
    >
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        selectable={true}
        selectMirror={true}
        select={handleDateSelect}
        eventClick={handleEventClick}  // Add this line
        events={events}
        height="auto"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        datesSet={onDatesSet}
        viewDidMount={onViewMount}
        dayMaxEvents={3}
        moreLinkClick="popover"
        eventDisplay="block"
        eventTextColor="#ffffff"
        eventBorderColor="transparent"
        nowIndicator={true}
        dayHeaderFormat={{ weekday: 'short' }}
        buttonText={{
          today: 'Aujourd\'hui',
          month: 'Mois',
          week: 'Semaine',
          day: 'Jour',
        }}
        validRange={{
          start: new Date().toISOString().split('T')[0]
        }}
        // Add callback to style days after events are rendered
        eventDidMount={(info) => {
          // Trigger re-styling after events are mounted
          setTimeout(() => {
            const calendarEl = document.querySelector('.fc');
            if (!calendarEl) return;

            const dayCells = calendarEl.querySelectorAll('.fc-daygrid-day');
            
            dayCells.forEach((dayCell: Element) => {
              const dayElement = dayCell as HTMLElement;
              const dayDate = dayElement.getAttribute('data-date');
              if (!dayDate) return;

              const dayEvents = events.filter(event => {
                const eventStart = new Date(event.start);
                const eventEnd = new Date(event.end);
                const day = new Date(dayDate);
                
                return eventStart <= day && day < eventEnd;
              });

              if (dayEvents.length > 0) {
                // Admin can see all events, agents only see owned events
                if (isAdmin) {
                  // Admin: Show all events, no restrictions
                  const eventColor = dayEvents[0].backgroundColor || dayEvents[0].borderColor || theme.palette.primary.main;
                  const rgbaColor = eventColor.includes('rgb') 
                    ? eventColor.replace('rgb', 'rgba').replace(')', ', 0.20)')
                    : `${eventColor}30`;
                  
                  dayElement.style.backgroundColor = rgbaColor;
                  dayElement.classList.remove('fc-day-disabled');
                } else {
                  // Agent: Check if there are non-owned events
                  const hasNonOwnedEvents = dayEvents.some(event => !event.is_owned);
                  
                  // Use the color of the first event
                  const eventColor = dayEvents[0].backgroundColor || dayEvents[0].borderColor || theme.palette.primary.main;
                  const rgbaColor = eventColor.includes('rgb') 
                    ? eventColor.replace('rgb', 'rgba').replace(')', ', 0.20)')
                    : `${eventColor}30`;
                  
                  dayElement.style.backgroundColor = rgbaColor;
                  
                  // Add disabled class if there are non-owned events
                  if (hasNonOwnedEvents) {
                    dayElement.classList.add('fc-day-disabled');
                  } else {
                    dayElement.classList.remove('fc-day-disabled');
                  }
                }
              } else {
                dayElement.style.backgroundColor = '';
                dayElement.classList.remove('fc-day-disabled');
              }
            });
          }, 50);
        }}
      />
      
      {/* Loading Overlay */}
      <Fade in={loading}>
        <Backdrop
          open={loading}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(2px)',
            zIndex: 1000,
            borderRadius: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <CircularProgress 
              size={48} 
              thickness={4}
              sx={{ 
                color: theme.palette.primary.main,
              }}
            />
            <Typography 
              variant="body1" 
              sx={{ 
                fontWeight: 500,
                color: theme.palette.text.primary,
              }}
            >
              Chargement du calendrier...
            </Typography>
          </Box>
        </Backdrop>
      </Fade>
    </Box>
  );
};

export default CustomCalendar;