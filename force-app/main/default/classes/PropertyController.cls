public with sharing class PropertyController {

    @AuraEnabled(cacheable=true)
    public static List<Property__c> getProperties() {

        return [
            SELECT Id,
                   Name,
                   Type__c,
                   Status__c,
                   Furnishing_Status__c,
                   Rent__c,
                   City__c
            FROM Property__c
            ORDER BY Name
            LIMIT 25
        ];
    }

}