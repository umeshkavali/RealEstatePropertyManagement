public with sharing class TenantController 
{
    @AuraEnabled(cacheable=true)
    public static List<Tenant__c> searchTenants(String searchKey) {

    String key = '%' + searchKey + '%';

    return [
        SELECT Id, Name, Email__c, Phone__c
        FROM Tenant__c
        WHERE Name LIKE :key
        ORDER BY Name
        LIMIT 10
    ];

}

@AuraEnabled(cacheable=true)
public static Decimal getPropertyRent(Id propertyId) {

    Property__c property = [
        SELECT Rent__c
        FROM Property__c
        WHERE Id = :propertyId
        LIMIT 1
    ];

    return property.Rent__c;

}
@AuraEnabled(cacheable=true)
public static String getPropertyStatus(Id propertyId) {

    Property__c property = [

        SELECT Status__c

        FROM Property__c

        WHERE Id = :propertyId

        LIMIT 1

    ];

    return property.Status__c;

}
    
}