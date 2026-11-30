package com.iplauction;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;
@SpringBootApplication @EnableScheduling
public class AuctionApplication {
 public static void main(String[] args){SpringApplication.run(AuctionApplication.class,args);}
 @Bean Engine engine(org.springframework.jdbc.core.JdbcTemplate jdbc,com.fasterxml.jackson.databind.ObjectMapper mapper){return new RoomStore(jdbc,mapper).load();}
}
