import { LightningElement, wire } from 'lwc';
import getProperties from '@salesforce/apex/PropertyController.getProperties';

export default class PropertyList extends LightningElement {

    properties;
    error;

    @wire(getProperties)
    wiredProperties({ error, data }) {

        console.log('Data : ', data);
        console.log('Error : ', error);

        if (data) {
            this.properties = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.properties = undefined;
        }
    }
}