import chalk from 'chalk';
import { RegisterMesages } from '../config/messages';
import { AggregatedStatisticsType, Statistics, StatisticsProviders, StatisticsSources } from '../config/types';

export class Register {
  /**
   * Array of objects containing key-value pairs of all statistics providers
   *
   * provider -- Name of the class that generates statistics (key)
   *
   * monitorMethod --  Method that returns statistics (value)
   */
  private sources: StatisticsSources[] = [];

  /**
   * Registers method that provides statistics.
   * @param provider - The name of the class that collects statistics (ex 'PaymentSystem').
   * @param getStatistics - The function that returns the provider's statistics (ex 'monitorStatistics')
   * @returns true when method is registered
   */
  
  registerMethods(provider: StatisticsProviders, getStatistics: () => Statistics): boolean {
    this.sources.push({provider: provider, monitorMethod: getStatistics}); // assigns the statistics method to the specific provider

    console.log(chalk.bold(`${provider}`, RegisterMesages.registeredMethod));
    return true;
  }

  /**
   * Aggregates statistics from all registered sources.
   * @returns A combined object with statistics from all sources.
   */
  aggregateStatistics(): AggregatedStatisticsType {
    const aggregated: AggregatedStatisticsType = {Timestamp: new Date().toLocaleString('en-GB')};

    this.sources.forEach((source) => {
      aggregated[source.provider] = source.monitorMethod();
    });
    return aggregated;
  }
}
