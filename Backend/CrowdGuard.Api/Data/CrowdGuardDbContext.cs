using System;
using System.Collections.Generic;
using CrowdGuard.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CrowdGuard.Api.Data;

public partial class CrowdGuardDbContext : DbContext
{
    public CrowdGuardDbContext(DbContextOptions<CrowdGuardDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Alert> Alerts { get; set; }

    public virtual DbSet<CrowdReading> CrowdReadings { get; set; }

    public virtual DbSet<Incident> Incidents { get; set; }

    public virtual DbSet<Location> Locations { get; set; }

    public virtual DbSet<RiskEvent> RiskEvents { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Alert>(entity =>
        {
            entity.HasKey(e => e.AlertId).HasName("PK__Alerts__EBB16A8D067DC858");

            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(getdate())");
            entity.Property(e => e.Reason).HasMaxLength(500);
            entity.Property(e => e.RiskLevel).HasMaxLength(20);
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .HasDefaultValue("PENDING");

            entity.HasOne(d => d.Location).WithMany(p => p.Alerts)
                .HasForeignKey(d => d.LocationId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Alerts__Location__412EB0B6");

            entity.HasOne(d => d.Reading).WithMany(p => p.Alerts)
                .HasForeignKey(d => d.ReadingId)
                .HasConstraintName("FK__Alerts__ReadingI__4222D4EF");
        });

        modelBuilder.Entity<CrowdReading>(entity =>
        {
            entity.HasKey(e => e.ReadingId).HasName("PK__CrowdRea__C80F9C4EDB4E0ACE");

            entity.Property(e => e.AlertStatus)
                .HasMaxLength(20)
                .HasDefaultValue("NONE");
            entity.Property(e => e.LocationName).HasMaxLength(100);
            entity.Property(e => e.RiskLevel).HasMaxLength(20);
            entity.Property(e => e.Timestamp).HasDefaultValueSql("(getdate())");

            entity.HasOne(d => d.Location).WithMany(p => p.CrowdReadings)
                .HasForeignKey(d => d.LocationId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__CrowdRead__Locat__3A81B327");
        });

        modelBuilder.Entity<Incident>(entity =>
        {
            entity.HasKey(e => e.IncidentId).HasName("PK__Incident__3D8053B26FF58BBE");

            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(getdate())");
            entity.Property(e => e.IncidentCode).HasMaxLength(20);
            entity.Property(e => e.RiskLevel).HasMaxLength(20);
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .HasDefaultValue("ACTIVE");

            entity.HasOne(d => d.Alert).WithMany(p => p.Incidents)
                .HasForeignKey(d => d.AlertId)
                .HasConstraintName("FK__Incidents__Alert__47DBAE45");

            entity.HasOne(d => d.Location).WithMany(p => p.Incidents)
                .HasForeignKey(d => d.LocationId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Incidents__Locat__46E78A0C");
        });

        modelBuilder.Entity<Location>(entity =>
        {
            entity.HasKey(e => e.LocationId).HasName("PK__Location__E7FEA4978857CB8F");

            entity.Property(e => e.LocationName).HasMaxLength(100);
            entity.Property(e => e.ZoneCapacity).HasDefaultValue(1000);
        });

        modelBuilder.Entity<RiskEvent>(entity =>
        {
            entity.HasKey(e => e.RiskEventId).HasName("PK__RiskEven__C5BB3533D3483C06");

            entity.Property(e => e.Timestamp).HasDefaultValueSql("(getdate())");

            entity.HasOne(d => d.Location).WithMany(p => p.RiskEvents)
                .HasForeignKey(d => d.LocationId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__RiskEvent__Locat__4CA06362");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
