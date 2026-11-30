package pe.upn.sannaperu.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.net.URI;
import javax.sql.DataSource;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

@Configuration
public class RenderDataSourceConfiguration {

    @Bean
    @ConditionalOnProperty(name = "DATABASE_URL")
    DataSource renderDataSource(Environment environment) {
        URI databaseUri;
        try {
            databaseUri = URI.create(environment.getRequiredProperty("DATABASE_URL"));
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("DATABASE_URL must be a valid PostgreSQL connection URI.", e);
        }

        if (!"postgresql".equalsIgnoreCase(databaseUri.getScheme())
                || databaseUri.getHost() == null
                || databaseUri.getRawPath() == null
                || databaseUri.getPort() < 0) {
            throw new IllegalStateException("DATABASE_URL must point to a PostgreSQL host, port, and database.");
        }

        String jdbcUrl = "jdbc:postgresql://" + databaseUri.getHost() + ":" + databaseUri.getPort()
                + databaseUri.getRawPath();
        if (databaseUri.getRawQuery() != null) {
            jdbcUrl += "?" + databaseUri.getRawQuery();
        }

        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(jdbcUrl);
        config.setUsername(environment.getRequiredProperty("DATABASE_USERNAME"));
        config.setPassword(environment.getRequiredProperty("DATABASE_PASSWORD"));
        return new HikariDataSource(config);
    }
}
