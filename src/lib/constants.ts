import { SampleCSV } from '@/types/crm';

export const SAMPLE_CSVS: SampleCSV[] = [
  {
    id: 'sample-groweasy',
    name: 'Sample CRM Records (Assignment Standard)',
    description: 'The exact sample dataset provided in the GrowEasy assignment specifications.',
    filename: 'groweasy_sample_leads.csv',
    csvContent: `created_at,name,email,country_code,mobile_without_country_code,company,city,state,country,lead_owner,crm_status,crm_note,data_source,possession_time,description
2026-05-13 14:20:48,John Doe,john.doe@example.com,+91,9876543210,GrowEasy,Mumbai,Maharashtra,India,test@gmail.com,GOOD_LEAD_FOLLOW_UP,Client is asking to reschedule demo,,,
2026-05-13 14:25:30,Sarah Johnson,sarah.johnson@example.com,+91,9876543211,Tech Solutions,Bangalore,Karnataka,India,test@gmail.com,DID_NOT_CONNECT,"Person was busy, will try again next week",,,
2026-05-13 14:30:15,Rajesh Patel,rajesh.patel@example.com,+91,9876543212,Startup Inc,Delhi,Delhi,India,test@gmail.com,BAD_LEAD,Not interested in our services,,,
2026-05-13 14:35:22,Priya Singh,priya.singh@example.com,+91,9876543213,Enterprise Corp,Pune,Maharashtra,India,test@gmail.com,SALE_DONE,"Deal closed, onboarding in progress",,,`,
  },
  {
    id: 'sample-fb-ads',
    name: 'Facebook Lead Ads Export (Messy Headers)',
    description: 'Simulates a raw Facebook Ads CSV with non-standard column names and custom formatting.',
    filename: 'fb_lead_ads_export_2026.csv',
    csvContent: `lead_id,created_time,ad_campaign_name,full_name,primary_email,phone_number,city_location,state_region,lead_stage,agent_notes
FB_9921,2026-06-01 10:15:00,Summer_Sale_Campaign,Amit Kumar,amit.k@gmail.com,+91 9123456780,Hyderabad,Telangana,Interested,Customer wants a demo call on Monday
FB_9922,2026-06-01 11:20:33,Summer_Sale_Campaign,Neelam Sharma,neelam.s@yahoo.com,0091 9811122233,Noida,UP,No Answer,Call rang multiple times no reply
FB_9923,2026-06-01 12:05:10,Summer_Sale_Campaign,Vikram Rathore,vikram@rathore.in,9876500000,Jaipur,Rajasthan,Closed Deal,Payment completed via UPI onboarding next
FB_9924,2026-06-01 14:30:45,Summer_Sale_Campaign,Anjali Mehta,anjali.m@gmail.com,+91 9988776655,Ahmedabad,Gujarat,Junk Lead,Wrong number provided not looking for CRM
FB_9925,2026-06-01 16:45:00,Summer_Sale_Campaign,Rohan Desai,rohan.d@desai.co.in,+91 9000011111 / 9000022222,Surat,Gujarat,Follow Up,Provided alternate mobile number for WhatsApp`,
  },
  {
    id: 'sample-real-estate',
    name: 'Real Estate CRM Export (Messy & Missing Data)',
    description: 'Simulates real estate inquiries with builder project names, possession timelines, and multiple contacts.',
    filename: 'real_estate_leads_meridian.csv',
    csvContent: `Date,Cust Name,Contact No,Email Address,Builder Project,Possession Time,Remark Status,Follow Up Note,Assigned Agent,Budget Details
13/05/2026 10:00,Suresh Raina,9800012345,suresh.r@gmail.com,meridian_tower,Dec 2026,Good Lead,Looking for 3BHK high floor,agent1@groweasy.ai,1.5 Cr
13/05/2026 11:30,Kareena Kapoor,9800054321 / 9800054322,kareena@kapoor.com,eden_park,Immediate,Hot Lead,Interested in villa plot visiting site Saturday,agent2@groweasy.ai,3.0 Cr
13/05/2026 13:15,Manish Malhotra,,,varah_swamy,Mid 2027,Bad Lead,No email and no phone number provided in sheet,agent1@groweasy.ai,50 Lakhs
13/05/2026 15:45,Deepika P,9700088888,deepika@gmail.com / deepika.work@gmail.com,sarjapur_plots,Ready to Move,Sale Done,Booking amount token received 10% paid,agent3@groweasy.ai,80 Lakhs
13/05/2026 17:20,Arjun Kapoor,9600077777,arjun@kapoor.in,leads_on_demand,2028,Did Not Connect,Out of coverage area will try tomorrow,agent2@groweasy.ai,1.2 Cr`,
  },
];
