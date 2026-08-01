public class DashboardSummary {

    @AuraEnabled
    public Integer totalProperties;

    @AuraEnabled
    public Integer availableProperties;

    @AuraEnabled
    public Integer occupiedProperties;

    @AuraEnabled
    public Decimal averageRent;

}