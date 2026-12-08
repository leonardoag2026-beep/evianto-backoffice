import { useParams } from 'react-router-dom';
import { css } from '@emotion/css';
import EventsManagerForm from '../../../modules/events-manager/components/events-manager-form';
import { EventSchedulesManager } from '../../../modules/events-manager/components/event-schedules-manager';
import { EventPricingManager } from '../../../modules/events-manager/components/event-pricing-manager';
import { EventWaitlistPanel } from '../../../modules/events-manager/components/event-waitlist-panel';

const styles = {
  container: css`
    width: clamp(0rem, 100%, 90rem); /* 1440px = 90rem */
    margin: 0 auto;
  `,
  schedulesSection: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 2rem auto 0;
  `,
  pricingSection: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 2rem auto 0;
  `,
  waitlistSection: css`
    width: clamp(0rem, 100%, 90rem);
    margin: 2rem auto 0;
  `,
};

const EventEdit = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <>
      <EventsManagerForm id={id} defaultMode="view" className={styles.container} />
      
      {id && (
        <>
          <div className={styles.schedulesSection}>
            <EventSchedulesManager eventId={id} />
          </div>

          <div className={styles.pricingSection}>
            <EventPricingManager eventId={id} />
          </div>

          <div className={styles.waitlistSection}>
            <EventWaitlistPanel eventId={id} />
          </div>
        </>
      )}
    </>
  );
};

export default EventEdit;
