import { LightningElement, api, wire } from 'lwc';
import getPropertyById from '@salesforce/apex/PropertyController.getPropertyById';

export default class PropertyDetails extends LightningElement {

    @api recordId;

    property;
    error;

    @wire(getPropertyById, { propertyId: '$recordId' })
    wiredProperty({ error, data }) {

        if (data) {
            this.property = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.property = undefined;
        }

    }

}