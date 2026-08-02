public with sharing class PropertyController {

    @AuraEnabled(cacheable=true)
    public static List<Property__c> getProperties(
        String searchKey,
        String status,
        String furnishingStatus,
        Decimal minRent,
        Decimal maxRent
    ) {

        String query = 'SELECT Id, Name, City__c, State__c, Rent__c, Status__c, Type__c, Furnishing_Status__c ' +
                       'FROM Property__c WHERE Id != null';

        if (!String.isBlank(searchKey)) {
            query += ' AND Name LIKE \'%' + String.escapeSingleQuotes(searchKey) + '%\'';
        }

        if (!String.isBlank(status)) {
            query += ' AND Status__c = \'' + String.escapeSingleQuotes(status) + '\'';
        }

        if (!String.isBlank(furnishingStatus)) {
            query += ' AND Furnishing_Status__c = \'' + String.escapeSingleQuotes(furnishingStatus) + '\'';
        }

        if (minRent != null) {
            query += ' AND Rent__c >= ' + minRent;
        }

        if (maxRent != null) {
            query += ' AND Rent__c <= ' + maxRent;
        }

        query += ' ORDER BY CreatedDate DESC';

        return Database.query(query);
    }

    @AuraEnabled(cacheable=true)
public static DashboardSummary getDashboardSummary() {

    DashboardSummary summary = new DashboardSummary();

    summary.totalProperties =
        [SELECT COUNT() FROM Property__c];

    summary.availableProperties =
        [SELECT COUNT()
         FROM Property__c
         WHERE Status__c='Available'];

    summary.occupiedProperties =
        [SELECT COUNT()
         FROM Property__c
         WHERE Status__c='Occupied'];

    AggregateResult avgResult = [

        SELECT AVG(Rent__c) avgRent

        FROM Property__c

    ];

    summary.averageRent =
        (Decimal)avgResult.get('avgRent');

    return summary;

}
@AuraEnabled(cacheable=true)
public static Property__c getPropertyById(Id propertyId) {

    return [

        SELECT Id,
               Name,
               Address__c,
               City__c,
               State__c,
               Country__c,
               Postal_Code__c,
               Rent__c,
               Status__c,
               Type__c,
               Furnishing_Status__c,
               Description__c,
               Latitude__c,
               Longitude__c

        FROM Property__c

        WHERE Id = :propertyId

        LIMIT 1

    ];

}

@AuraEnabled
public static void bookProperty(
    Id propertyId,
    Id tenantId,
    Date startDate,
    Date endDate,
    Decimal agreedRent,
    String terms
) {

    Lease_Agreement__c lease = new Lease_Agreement__c();

    lease.Property__c = propertyId;
    lease.Tenant__c = tenantId;
    lease.Start_Date__c = startDate;
    lease.End_Date__c = endDate;
    lease.Agreed_Rent__c = agreedRent;
    lease.Terms__c = terms;

    insert lease;

    Property__c property = [
        SELECT Id, Status__c
        FROM Property__c
        WHERE Id = :propertyId
        LIMIT 1
    ];

    property.Status__c = 'Occupied';

    update property;

}

@AuraEnabled(cacheable=true)
    public static Decimal getPropertyRent(Id propertyId) {

        Property__c p = [
            SELECT Rent__c
            FROM Property__c
            WHERE Id = :propertyId
            LIMIT 1
        ];

        return p.Rent__c;

    }

    @AuraEnabled(cacheable=true)
public static List<Lease_Agreement__c> getLeaseAgreements(Id propertyId) {

    return [

        SELECT
            Id,
            Name,
            Tenant__r.Name,
            Start_Date__c,
            End_Date__c,
            Agreed_Rent__c

        FROM Lease_Agreement__c

        WHERE Property__c = :propertyId

        ORDER BY CreatedDate DESC

    ];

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