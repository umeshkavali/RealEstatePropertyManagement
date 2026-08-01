import { LightningElement } from 'lwc';
import getProperties from '@salesforce/apex/PropertyController.getProperties';
import getDashboardSummary from '@salesforce/apex/PropertyController.getDashboardSummary';

import { NavigationMixin } from 'lightning/navigation';
import { deleteRecord } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

const COLUMNS = [
{
    label: 'Property Name',
    fieldName: 'propertyUrl',
    type: 'url',
    typeAttributes: {
        label: {
            fieldName: 'Name'
        },
        target: '_self'
    }
},    { label: 'City', fieldName: 'City__c', type: 'text' },
    { label: 'State', fieldName: 'State__c', type: 'text' },
    { label: 'Rent', fieldName: 'Rent__c', type: 'currency' },
    { label: 'Status', fieldName: 'Status__c', type: 'text' },
    { label: 'Type', fieldName: 'Type__c', type: 'text' },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'Edit', name: 'edit' },
                { label: 'Delete', name: 'delete' }
            ]
        }
    }
];

export default class PropertyList extends NavigationMixin(LightningElement) {

    columns = COLUMNS;

    // Dashboard KPI Values
    totalProperties = 0;
    availableProperties = 0;
    occupiedProperties = 0;
    averageRent = 0;

    properties = [];
    filteredProperties = [];
    error;

    searchKey = '';
    status = '';
    furnishingStatus = '';
    minRent;
    maxRent;

    statusOptions = [
        { label: 'All', value: '' },
        { label: 'Available', value: 'Available' },
        { label: 'Occupied', value: 'Occupied' }
    ];

    furnishingOptions = [
        { label: 'All', value: '' },
        { label: 'Furnished', value: 'Furnished' },
        { label: 'Semi-Furnished', value: 'Semi-Furnished' },
        { label: 'Unfurnished', value: 'Unfurnished' }
    ];

   connectedCallback() {

    this.loadProperties();
    this.loadDashboardSummary();

}

    loadProperties() {

        getProperties({
            searchKey: this.searchKey,
            status: this.status,
            furnishingStatus: this.furnishingStatus,
            minRent: this.minRent,
            maxRent: this.maxRent
        })
        .then(result => {

    this.properties = result.map(record => {
        return {
            ...record,
            propertyUrl: '/' + record.Id
        };
    });

    this.filteredProperties = [...this.properties];

    this.error = undefined;

})
        .catch(error => {
            this.error = error;
            this.properties = [];
            this.filteredProperties = [];
        });

    }
    loadDashboardSummary() {

    getDashboardSummary()

        .then(result => {

            this.totalProperties = result.totalProperties;
            this.availableProperties = result.availableProperties;
            this.occupiedProperties = result.occupiedProperties;
            this.averageRent = result.averageRent;

        })

        .catch(error => {

            console.error(error);

        });

}

    handleSearch(event) {
        this.searchKey = event.target.value;
        this.loadProperties();
    }

    handleStatusChange(event) {
        this.status = event.detail.value;
        this.loadProperties();
    }

    handleFurnishingChange(event) {
        this.furnishingStatus = event.detail.value;
        this.loadProperties();
    }

    handleMinRent(event) {
        this.minRent = event.target.value;
        this.loadProperties();
    }

    handleMaxRent(event) {
        this.maxRent = event.target.value;
        this.loadProperties();
    }

    handleNew() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: {
                objectApiName: 'Property__c',
                actionName: 'new'
            }
        });
    }

    handleRowAction(event) {

        const actionName = event.detail.action.name;
        const row = event.detail.row;

        if (actionName === 'edit') {
            this.editProperty(row.Id);
        } else if (actionName === 'delete') {
            this.deleteProperty(row.Id);
        }

    }

    editProperty(recordId) {

        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: recordId,
                objectApiName: 'Property__c',
                actionName: 'edit'
            }
        });

    }

    deleteProperty(recordId) {

        deleteRecord(recordId)
        .then(() => {

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Property deleted successfully.',
                    variant: 'success'
                })
            );

            this.loadProperties();
            this.loadDashboardSummary();

        })
        .catch(error => {

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: error.body.message,
                    variant: 'error'
                })
            );

        });

    }

}