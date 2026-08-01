import { LightningElement, api, wire } from 'lwc';
import getLeaseAgreements from '@salesforce/apex/PropertyController.getLeaseAgreements';

const COLUMNS = [

    {
        label: 'Lease Name',
        fieldName: 'Name',
        type: 'text'
    },

    {
        label: 'Tenant',
        fieldName: 'tenantName',
        type: 'text'
    },

    {
        label: 'Start Date',
        fieldName: 'Start_Date__c',
        type: 'date'
    },

    {
        label: 'End Date',
        fieldName: 'End_Date__c',
        type: 'date'
    },

    {
        label: 'Agreed Rent',
        fieldName: 'Agreed_Rent__c',
        type: 'currency'
    }

];

export default class LeaseAgreementList extends LightningElement {

    @api recordId;

    columns = COLUMNS;

    leaseAgreements = [];

    error;

    @wire(getLeaseAgreements, { propertyId: '$recordId' })

    wiredLeaseAgreements({ data, error }) {

        if (data) {

            this.leaseAgreements = data.map(record => {

                return {

                    ...record,

                    tenantName: record.Tenant__r ? record.Tenant__r.Name : ''

                };

            });

            this.error = undefined;

        }

        else if (error) {

            this.error = error;

            this.leaseAgreements = [];

        }

    }

}