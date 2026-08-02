import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';

import bookProperty from '@salesforce/apex/PropertyController.bookProperty';
import searchTenants from '@salesforce/apex/TenantController.searchTenants';
import getPropertyRent from '@salesforce/apex/PropertyController.getPropertyRent';
import getPropertyStatus from '@salesforce/apex/PropertyController.getPropertyStatus';

export default class PropertyBooking extends NavigationMixin(LightningElement) {

    @api recordId;

    searchKey = '';
    tenantList = [];
    showDropdown = false;
    selectedTenantName = '';

    propertyStatus;
    isOccupied = false;

    tenantId;
    startDate;
    endDate;
    agreedRent;
    terms;

    // ==========================================
    // Load Property Details
    // ==========================================

    connectedCallback() {

        // Get Property Rent
        getPropertyRent({ propertyId: this.recordId })
            .then(result => {
                this.agreedRent = result;
            })
            .catch(error => {
                console.error('Rent Error:', error);
            });

        // Get Property Status
        getPropertyStatus({ propertyId: this.recordId })
            .then(result => {
                this.propertyStatus = result;
                this.isOccupied = (result === 'Occupied');
            })
            .catch(error => {
                console.error('Status Error:', error);
            });

    }

    // ==========================================
    // Tenant Search
    // ==========================================

    handleSearch(event) {

        this.searchKey = event.target.value;
        this.selectedTenantName = this.searchKey;

        if (!this.searchKey || this.searchKey.trim().length < 2) {

            this.tenantList = [];
            this.showDropdown = false;
            return;

        }

        searchTenants({ searchKey: this.searchKey })

            .then(result => {

                this.tenantList = result;
                this.showDropdown = result.length > 0;

            })

            .catch(error => {

                console.error(error);

                this.tenantList = [];
                this.showDropdown = false;

            });

    }

    handleSelectTenant(event) {

        this.tenantId = event.currentTarget.dataset.id;
        this.selectedTenantName = event.currentTarget.dataset.name;
        this.showDropdown = false;

    }

    // ==========================================
    // Input Handlers
    // ==========================================

    handleStartDate(event) {
        this.startDate = event.target.value;
    }

    handleEndDate(event) {
        this.endDate = event.target.value;
    }

    handleAgreedRent(event) {
        this.agreedRent = event.target.value;
    }

    handleTerms(event) {
        this.terms = event.target.value;
    }

    // ==========================================
    // Booking
    // ==========================================

    handleBooking() {

        if (!this.tenantId) {

            this.showToast(
                'Error',
                'Please select a Tenant.',
                'error'
            );
            return;

        }

        if (!this.startDate) {

            this.showToast(
                'Error',
                'Please select Start Date.',
                'error'
            );
            return;

        }

        if (!this.endDate) {

            this.showToast(
                'Error',
                'Please select End Date.',
                'error'
            );
            return;

        }

        if (this.endDate <= this.startDate) {

            this.showToast(
                'Error',
                'End Date should be greater than Start Date.',
                'error'
            );
            return;

        }

        if (!this.agreedRent || this.agreedRent <= 0) {

            this.showToast(
                'Error',
                'Agreed Rent should be greater than 0.',
                'error'
            );
            return;

        }

        bookProperty({

            propertyId: this.recordId,
            tenantId: this.tenantId,
            startDate: this.startDate,
            endDate: this.endDate,
            agreedRent: this.agreedRent,
            terms: this.terms

        })

        .then(() => {

            this.showToast(
                'Success',
                'Property booked successfully.',
                'success'
            );

            this.dispatchEvent(
                new CustomEvent('bookingcomplete')
            );

            this[NavigationMixin.Navigate]({
                type: 'standard__recordPage',
                attributes: {
                    recordId: this.recordId,
                    objectApiName: 'Property__c',
                    actionName: 'view'
                }
            });

        })

        .catch(error => {

            this.showToast(
                'Error',
                error.body.message,
                'error'
            );

        });

    }

    // ==========================================
    // Toast
    // ==========================================

    showToast(title, message, variant) {

        this.dispatchEvent(

            new ShowToastEvent({

                title,
                message,
                variant

            })

        );

    }

}